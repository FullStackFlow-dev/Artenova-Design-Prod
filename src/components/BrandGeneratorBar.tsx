import React, {useRef, useState} from 'react';
import {
  AlertCircle,
  Globe,
  ImagePlus,
  Loader2,
  MessageSquareText,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {GeneratedBrandPayload} from '../types/brand';

export type InputMode = 'brand' | 'url' | 'image' | 'prompt';

const STYLES = ['Minimaliste', 'Luxe', 'Tech', 'Éditorial', 'Organique'] as const;

const PROMPT_PRESETS = [
  'Maison de joaillerie contemporaine à Paris, lignes architecturales or et obsidienne',
  'Studio d’architecture durable scandinave, teintes sauge sombre, pierre calcaire et laiton',
  'Marque de streetwear minimaliste et techwear, contraste monochrome strict et géométrie précise',
];

interface BrandGeneratorBarProps {
  onIdentityGenerated: (payload: GeneratedBrandPayload) => void;
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

async function extractPaletteFromImageDataUrl(dataUrl: string): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 48;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve([]);
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;
      const buckets = new Map<string, {r: number; g: number; b: number; count: number}>();

      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 128) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        // Quantize to 32-step buckets
        const qr = Math.round(r / 32) * 32;
        const qg = Math.round(g / 32) * 32;
        const qb = Math.round(b / 32) * 32;
        const key = `${qr},${qg},${qb}`;
        const existing = buckets.get(key);
        if (existing) {
          existing.r += r;
          existing.g += g;
          existing.b += b;
          existing.count += 1;
        } else {
          buckets.set(key, {r, g, b, count: 1});
        }
      }

      const sorted = Array.from(buckets.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map((c) => rgbToHex(c.r / c.count, c.g / c.count, c.b / c.count));

      resolve(sorted);
    };
    img.onerror = () => resolve([]);
    img.src = dataUrl;
  });
}

export const BrandGeneratorBar: React.FC<BrandGeneratorBarProps> = ({
  onIdentityGenerated,
}) => {
  const [mode, setMode] = useState<InputMode>('brand');

  // Mode 1: Brand & Sector
  const [brandName, setBrandName] = useState('ArtéNova Shop');
  const [sector, setSector] = useState('Mode Urbaine & Design E-Commerce');
  const [slogan, setSlogan] = useState('MAISON DIGITALE');
  const [style, setStyle] = useState<string>('Luxe');

  // Mode 2: Website URL
  const [websiteUrl, setWebsiteUrl] = useState(
    'https://artenova-shop-ecommerce.vercel.app/'
  );
  const [urlNotes, setUrlNotes] = useState('');

  // Mode 3: Inspiration image / sketch
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/png');
  const [imageBrandHint, setImageBrandHint] = useState('');
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Mode 4: Free Prompt
  const [freePrompt, setFreePrompt] = useState('');

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleImageFile = async (file: File) => {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setErrorMessage('Veuillez importer un fichier image (PNG, JPG ou WebP).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage("L'image sélectionnée est trop volumineuse (max 15 Mo).");
      return;
    }
    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = async () => {
      let dataUrl = reader.result as string;
      let targetMime = file.type || 'image/png';

      // Optimise automatiquement les images > 2,4 Mo pour rester sous la limite 4,5 Mo des fonctions Serverless Vercel
      if (file.size > 2.4 * 1024 * 1024) {
        dataUrl = await new Promise<string>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const maxDim = 1600;
            const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * ratio));
            canvas.height = Math.max(1, Math.round(img.height * ratio));
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(dataUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            targetMime = 'image/jpeg';
            resolve(canvas.toDataURL('image/jpeg', 0.86));
          };
          img.onerror = () => resolve(dataUrl);
          img.src = dataUrl;
        });
      }

      setImagePreviewUrl(dataUrl);
      setImageMimeType(targetMime);
      const commaIdx = dataUrl.indexOf(',');
      setImageBase64(commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl);
      const colors = await extractPaletteFromImageDataUrl(dataUrl);
      setExtractedColors(colors);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (mode === 'brand' && !brandName.trim()) {
      setErrorMessage('Veuillez saisir un nom de marque.');
      return;
    }
    if (mode === 'url' && !websiteUrl.trim()) {
      setErrorMessage('Veuillez coller une URL de site web à analyser.');
      return;
    }
    if (mode === 'image' && !imageBase64) {
      setErrorMessage("Veuillez déposer une image d'inspiration ou un croquis.");
      return;
    }
    if (mode === 'prompt' && !freePrompt.trim()) {
      setErrorMessage('Veuillez décrire votre vision créative.');
      return;
    }

    setIsGenerating(true);
    try {
      const payloadBody =
        mode === 'brand'
          ? {mode, brandName, sector, slogan, style}
          : mode === 'url'
            ? {mode, url: websiteUrl, prompt: urlNotes}
            : mode === 'image'
              ? {
                  mode,
                  imageBase64,
                  mimeType: imageMimeType,
                  brandName: imageBrandHint,
                  extractedColors,
                }
              : {mode, prompt: freePrompt};

      const res = await fetch('/api/generate-brand', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payloadBody),
      });

      const rawBody = await res.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        const apiError =
          data && typeof data.error === 'string'
            ? data.error
            : `Erreur serveur (${res.status}) lors de la génération de l’identité.`;
        throw new Error(apiError);
      }

      if (!data) {
        throw new Error('Réponse vide reçue du serveur.');
      }

      onIdentityGenerated(data as unknown as GeneratedBrandPayload);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Impossible de contacter le studio de génération.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const tabs: {id: InputMode; label: string; icon: React.ReactNode}[] = [
    {id: 'brand', label: 'Nom & Secteur', icon: <Tag className="w-3.5 h-3.5" />},
    {id: 'url', label: 'Lien de site (URL)', icon: <Globe className="w-3.5 h-3.5" />},
    {
      id: 'image',
      label: 'Image / Croquis',
      icon: <ImagePlus className="w-3.5 h-3.5" />,
    },
    {
      id: 'prompt',
      label: 'Prompt libre',
      icon: <MessageSquareText className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#161619] shadow-xs overflow-hidden mb-10 transition-colors"
    >
      {/* Top Mode Switcher Bar */}
      <div className="px-5 py-3.5 border-b border-black/8 dark:border-white/8 bg-[#FAF9F6] dark:bg-[#1C1C20] flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Modes d'entrée du générateur"
          className="flex flex-wrap items-center gap-1.5"
        >
          {tabs.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(tab.id);
                  setErrorMessage(null);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#121214] text-[#F6F4EF] dark:bg-[#F6F4EF] dark:text-[#121214]'
                    : 'text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF] hover:bg-black/5 dark:hover:bg-white/6'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs text-[#6E6B65] dark:text-[#98938B] hidden sm:inline">
          Moteur architectural · Génération multi-sources
        </span>
      </div>

      {/* Mode Content */}
      <div className="p-5 md:p-6">
        {mode === 'brand' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="input-brand-name"
                  className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-1.5"
                >
                  Nom de la marque
                </label>
                <input
                  id="input-brand-name"
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Ex : Maison Lumière, ArtéNova Shop..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/12 dark:border-white/12 bg-[#FAF9F6] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF] placeholder:text-[#6E6B65] dark:placeholder:text-[#7E7A72] focus:outline-none focus:border-[#141413] dark:focus:border-[#C29B57] focus:bg-white dark:focus:bg-[#161619] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="input-sector"
                  className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-1.5"
                >
                  Secteur d&apos;activité
                </label>
                <input
                  id="input-sector"
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="Ex : Haute parfumerie, Architecture, Tech..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/12 dark:border-white/12 bg-[#FAF9F6] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF] placeholder:text-[#6E6B65] dark:placeholder:text-[#7E7A72] focus:outline-none focus:border-[#141413] dark:focus:border-[#C29B57] focus:bg-white dark:focus:bg-[#161619] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="input-slogan"
                  className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-1.5"
                >
                  Slogan ou sous-titre (optionnel)
                </label>
                <input
                  id="input-slogan"
                  type="text"
                  value={slogan}
                  onChange={(e) => setSlogan(e.target.value)}
                  placeholder="Ex : ATELIER PARISIEN"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/12 dark:border-white/12 bg-[#FAF9F6] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF] placeholder:text-[#6E6B65] dark:placeholder:text-[#7E7A72] focus:outline-none focus:border-[#141413] dark:focus:border-[#C29B57] focus:bg-white dark:focus:bg-[#161619] transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[#6E6B65] dark:text-[#98938B] mr-1">
                  Style directeur :
                </span>
                {STYLES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStyle(s)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      style === s
                        ? 'border-[#141413] bg-[#141413] text-[#F6F4EF] dark:border-[#F6F4EF] dark:bg-[#F6F4EF] dark:text-[#121214]'
                        : 'border-black/10 dark:border-white/12 bg-white dark:bg-[#1C1C20] text-[#4B4944] dark:text-[#C5C1B9] hover:border-black/25 dark:hover:border-white/30'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {mode === 'url' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7">
              <label
                htmlFor="input-url"
                className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-1.5"
              >
                URL du site web existant à analyser
              </label>
              <input
                id="input-url"
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://artenova-shop-ecommerce.vercel.app/"
                className="w-full px-3.5 py-2.5 text-sm font-[family-name:var(--font-mono)] rounded-lg border border-black/12 dark:border-white/12 bg-[#FAF9F6] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF] focus:outline-none focus:border-[#141413] dark:focus:border-[#C29B57] focus:bg-white dark:focus:bg-[#161619] transition-colors"
              />
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="input-url-notes"
                className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-1.5"
              >
                Objectif de rebranding (optionnel)
              </label>
              <input
                id="input-url-notes"
                type="text"
                value={urlNotes}
                onChange={(e) => setUrlNotes(e.target.value)}
                placeholder="Ex : Positionnement plus luxueux, palette sombre..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/12 dark:border-white/12 bg-[#FAF9F6] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF] focus:outline-none focus:border-[#141413] dark:focus:border-[#C29B57] focus:bg-white dark:focus:bg-[#161619] transition-colors"
              />
            </div>
          </div>
        )}

        {mode === 'image' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageFile(file);
                }}
              />
              {!imagePreviewUrl ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleImageFile(file);
                  }}
                  className={`border border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                    isDragging
                      ? 'border-[#C29B57] bg-[#F6F4EF] dark:bg-[#232328]'
                      : 'border-black/20 dark:border-white/20 bg-[#FAF9F6] dark:bg-[#1C1C20] hover:border-black/40 dark:hover:border-white/40'
                  }`}
                >
                  <ImagePlus className="w-6 h-6 mx-auto mb-2 text-[#5D5A54] dark:text-[#A19D94]" />
                  <p className="text-sm font-medium text-[#141413] dark:text-[#F6F4EF]">
                    Glissez un croquis, un moodboard ou un ancien logo ici
                  </p>
                  <p className="text-xs text-[#6E6B65] dark:text-[#98938B] mt-1">
                    Ou cliquez pour sélectionner un fichier PNG, JPG ou WebP
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-4 p-3 rounded-lg border border-black/10 dark:border-white/10 bg-[#FAF9F6] dark:bg-[#1C1C20]">
                  <img
                    src={imagePreviewUrl}
                    alt="Aperçu de l'inspiration importée"
                    className="w-20 h-20 object-cover rounded-md border border-black/10 dark:border-white/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-1.5">
                      Palette extraite automatiquement
                    </p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {extractedColors.map((hex) => (
                        <div
                          key={hex}
                          className="flex items-center gap-1 text-[11px] font-[family-name:var(--font-mono)] text-[#4B4944] dark:text-[#C5C1B9]"
                        >
                          <span
                            className="w-4 h-4 rounded-xs border border-black/15 dark:border-white/20 inline-block"
                            style={{backgroundColor: hex}}
                          />
                          <span>{hex}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreviewUrl(null);
                      setImageBase64(null);
                      setExtractedColors([]);
                    }}
                    aria-label="Supprimer l'image"
                    className="p-1.5 rounded-md text-[#6E6B65] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="input-image-brand"
                className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-1.5"
              >
                Nom de marque associé (optionnel)
              </label>
              <input
                id="input-image-brand"
                type="text"
                value={imageBrandHint}
                onChange={(e) => setImageBrandHint(e.target.value)}
                placeholder="Ex : Atelier Solis"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/12 dark:border-white/12 bg-[#FAF9F6] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF] focus:outline-none focus:border-[#141413] dark:focus:border-[#C29B57] focus:bg-white dark:focus:bg-[#161619] transition-colors"
              />
            </div>
          </div>
        )}

        {mode === 'prompt' && (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="input-free-prompt"
                className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-1.5"
              >
                Décrivez l&apos;univers, les valeurs et l&apos;esthétique souhaités
              </label>
              <textarea
                id="input-free-prompt"
                rows={2}
                value={freePrompt}
                onChange={(e) => setFreePrompt(e.target.value)}
                placeholder="Ex : Une maison de parfum botanique nommée Sève d’Ambre, inspirée par l’architecture brutaliste et la lumière dorée..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/12 dark:border-white/12 bg-[#FAF9F6] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF] focus:outline-none focus:border-[#141413] dark:focus:border-[#C29B57] focus:bg-white dark:focus:bg-[#161619] transition-colors resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6E6B65] dark:text-[#98938B]">
              <span className="shrink-0">Idées rapides :</span>
              {PROMPT_PRESETS.map((preset, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setFreePrompt(preset)}
                  className="text-left hover:text-[#141413] dark:hover:text-[#F6F4EF] underline underline-offset-4 decoration-black/20 dark:decoration-white/25 cursor-pointer truncate max-w-full sm:max-w-xs"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer Action & Error Feedback */}
        <div className="mt-5 pt-4 border-t border-black/8 dark:border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-h-[1.25rem]">
            {errorMessage ? (
              <p
                role="alert"
                className="inline-flex items-center gap-2 text-xs font-medium text-red-700 dark:text-red-400"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </p>
            ) : (
              <p className="text-xs text-[#6E6B65] dark:text-[#98938B]">
                Génère simultanément les 3 logos vectoriels, la palette HEX/RGB,
                la typographie et les maquettes.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#121214] dark:bg-[#F6F4EF] text-[#F6F4EF] dark:text-[#121214] rounded-lg hover:bg-[#2A2927] dark:hover:bg-[#E7E3DA] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Synthèse en cours...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#C29B57]" />
                <span>Générer l&apos;identité visuelle</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};
