import {useRef, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  FolderArchive,
  Grid3x3,
  ImageDown,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {ArtNovaLogo, resolvePaletteColors} from './components/ArtNovaLogo';
import {BrandGeneratorBar} from './components/BrandGeneratorBar';
import {BrandMockups} from './components/BrandMockups';
import {BrandVariations} from './components/BrandVariations';
import {
  BrandIdentity,
  BrandPalette,
  DEFAULT_BRAND_PALETTES,
  DEFAULT_IDENTITY,
  DEFAULT_LOGO_CONCEPTS,
  FONT_PAIRINGS,
  GeneratedBrandPayload,
  LogoConfig,
  LogoConceptMeta,
  LogoLayout,
} from './types/brand';
import {
  buildStandaloneSvgString,
  downloadFaviconPack,
  downloadLogoPng,
  downloadLogoSvg,
  exportBrandKitZip,
} from './utils/exportLogo';

const DEFAULT_CONFIG: LogoConfig = {
  concept: 'arche-nova',
  layout: 'horizontal',
  surface: 'dark',
  paletteId: 'obsidienne-or',
  fontPairId: 'cormorant-jakarta',
  customAccent: undefined,
  showGrid: false,
  showSubtitle: true,
  letterSpacing: 1,
  strokeWeight: 2,
};

export default function App() {
  const [identity, setIdentity] = useState<BrandIdentity>(DEFAULT_IDENTITY);
  const [palettes, setPalettes] = useState<BrandPalette[]>(DEFAULT_BRAND_PALETTES);
  const [concepts, setConcepts] = useState<LogoConceptMeta[]>(DEFAULT_LOGO_CONCEPTS);
  const [config, setConfig] = useState<LogoConfig>(DEFAULT_CONFIG);

  const [copiedSvg, setCopiedSvg] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [exportingAsset, setExportingAsset] = useState(false);
  const mainLogoSvgRef = useRef<SVGSVGElement | null>(null);

  const {bg, ink, accent} = resolvePaletteColors(
    config.paletteId,
    config.surface,
    config.customAccent,
    palettes
  );

  const activeConceptMeta =
    concepts.find((c) => c.id === config.concept) ?? concepts[0];

  const notify = (message: string) => {
    setExportNotice(message);
    window.setTimeout(() => {
      setExportNotice((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const handleIdentityGenerated = (payload: GeneratedBrandPayload) => {
    setIdentity({
      brandName: payload.brandName,
      subtitle: payload.subtitle,
      tagline: payload.tagline,
      sector: payload.sector,
      websiteUrl: payload.websiteUrl,
      styleKey: payload.styleKey,
      brandStory: payload.brandStory,
    });

    const generatedPalette: BrandPalette = {
      ...payload.palette,
      id: 'generated-custom',
    };

    setPalettes([generatedPalette, ...DEFAULT_BRAND_PALETTES]);
    setConcepts(payload.concepts);
    setConfig((prev) => ({
      ...prev,
      paletteId: 'generated-custom',
      fontPairId: payload.fontPairId,
      customAccent: undefined,
    }));
    notify(`Identité « ${payload.brandName} » générée avec succès`);
  };

  const handleDownloadSvg = (withBackground = false) => {
    if (!mainLogoSvgRef.current) return;
    downloadLogoSvg(
      mainLogoSvgRef.current,
      identity,
      config,
      withBackground,
      bg
    );
    notify(
      withBackground ? 'SVG avec fond téléchargé' : 'SVG transparent téléchargé'
    );
  };

  const handleCopySvg = async () => {
    if (!mainLogoSvgRef.current) return;
    const svgString = buildStandaloneSvgString(mainLogoSvgRef.current);
    try {
      await navigator.clipboard.writeText(svgString);
      setCopiedSvg(true);
      notify('Code SVG copié dans le presse-papiers');
      window.setTimeout(() => setCopiedSvg(false), 2000);
    } catch {
      notify('Copie impossible sur ce navigateur');
    }
  };

  const handleDownloadPng = async (withBackground: boolean) => {
    setExportingAsset(true);
    try {
      await downloadLogoPng(
        identity,
        config,
        palettes,
        concepts,
        withBackground,
        2048
      );
      notify(
        withBackground
          ? 'PNG 2048px avec fond téléchargé'
          : 'PNG 2048px transparent téléchargé'
      );
    } catch {
      notify('Erreur lors de la génération PNG');
    } finally {
      setExportingAsset(false);
    }
  };

  const handleDownloadFavicon = async () => {
    setExportingAsset(true);
    try {
      await downloadFaviconPack(identity, config, palettes, concepts);
      notify('Favicon 512×512 PNG téléchargé');
    } catch {
      notify('Erreur lors de la génération du favicon');
    } finally {
      setExportingAsset(false);
    }
  };

  const handleExportBrandKit = async () => {
    setExportingAsset(true);
    try {
      await exportBrandKitZip(identity, config, palettes, concepts);
      notify('Brand Kit complet (.zip) téléchargé');
    } catch {
      notify("Erreur lors de l'exportation du Brand Kit");
    } finally {
      setExportingAsset(false);
    }
  };

  const layouts: {id: LogoLayout; label: string}[] = [
    {id: 'horizontal', label: 'Horizontal'},
    {id: 'stacked', label: 'Empilé'},
    {id: 'mark', label: 'Icône'},
  ];

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#141413] flex flex-col">
      {/* Top Bar Contract: 3 exact zones */}
      <header className="sticky top-0 z-30 bg-[#F6F4EF]/92 backdrop-blur-md border-b border-black/8">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#generateur"
            className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0"
          >
            ArtéNova Design Prod
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5D5A54]"
          >
            <a
              href="#generateur"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0"
            >
              Générateur
            </a>
            <a
              href="#studio"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0"
            >
              Studio
            </a>
            <a
              href="#declinaisons"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0"
            >
              Déclinaisons
            </a>
            <a
              href="#apercu-boutique"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0"
            >
              Aperçus
            </a>
          </nav>

          <button
            type="button"
            disabled={exportingAsset}
            onClick={handleExportBrandKit}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#121214] text-[#F6F4EF] rounded-lg hover:bg-[#2B2A28] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
          >
            <FolderArchive className="w-3.5 h-3.5 text-[#C29B57]" />
            <span>Exporter le Brand Kit</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero & Smart Multi-Source Generator */}
        <section id="generateur" className="pt-10 pb-6 md:pt-14 md:pb-8">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-3xl mb-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6B65] mb-3">
                <span>Plateforme d&apos;Identité Visuelle</span>
                <span aria-hidden="true">·</span>
                <span>Design Génératif &amp; Architectural</span>
                <span aria-hidden="true">·</span>
                <span>Exportation Vectorielle Complète</span>
              </div>
              <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-semibold tracking-tight text-[#141413] leading-[1.08] text-balance mb-3">
                Créez une identité de marque complète, du logotype au Brand Kit
              </h1>
              <p className="text-base text-[#5D5A54] leading-relaxed max-w-2xl">
                Partez d&apos;un nom et d&apos;un secteur, d&apos;une URL de
                site web, d&apos;un croquis d&apos;inspiration ou d&apos;un
                prompt libre pour orchestrer vos logos, palettes, typographies
                et maquettes en temps réel.
              </p>
            </div>

            <BrandGeneratorBar onIdentityGenerated={handleIdentityGenerated} />
          </div>
        </section>

        {/* Studio Workspace Split */}
        <section id="studio" className="pb-14 md:pb-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Dominant Focal Anchor: Logo Presentation Stage */}
              <div className="lg:col-span-7 flex flex-col rounded-xl border border-black/10 bg-white overflow-hidden shadow-xs">
                {/* Stage Toolbar */}
                <div className="px-5 py-3.5 border-b border-black/8 flex flex-wrap items-center justify-between gap-4 bg-[#FAF9F6]">
                  <div className="text-xs text-[#5D5A54]">
                    <span className="font-semibold text-[#141413]">
                      {identity.brandName}
                    </span>
                    <span className="mx-2 text-black/25" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {activeConceptMeta.code}. {activeConceptMeta.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({...prev, showGrid: !prev.showGrid}))
                      }
                      aria-pressed={config.showGrid}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        config.showGrid
                          ? 'bg-[#121214] text-[#F6F4EF] border-[#121214]'
                          : 'bg-white text-[#4B4944] border-black/10 hover:border-black/25'
                      }`}
                    >
                      <Grid3x3 className="w-3.5 h-3.5" />
                      <span>Grille</span>
                    </button>

                    <div className="inline-flex items-center p-0.5 bg-[#EAE7E0] rounded-md">
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({...prev, surface: 'light'}))
                        }
                        className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                          config.surface === 'light'
                            ? 'bg-white text-[#141413] shadow-xs'
                            : 'text-[#5D5A54] hover:text-[#141413]'
                        }`}
                      >
                        Clair
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({...prev, surface: 'dark'}))
                        }
                        className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                          config.surface === 'dark'
                            ? 'bg-[#121214] text-[#F6F4EF] shadow-xs'
                            : 'text-[#5D5A54] hover:text-[#141413]'
                        }`}
                      >
                        Sombre
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Live Vector Canvas */}
                <div
                  className={`relative flex-1 min-h-[340px] md:min-h-[420px] flex items-center justify-center p-10 md:p-14 transition-colors duration-200 ${
                    config.showGrid
                      ? config.surface === 'dark'
                        ? 'bg-atelier-grid-dark'
                        : 'bg-atelier-grid'
                      : ''
                  }`}
                  style={{backgroundColor: bg}}
                >
                  {config.showGrid && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-6 border border-dashed rounded-md"
                      style={{
                        borderColor:
                          config.surface === 'dark'
                            ? 'rgba(255,255,255,0.16)'
                            : 'rgba(0,0,0,0.14)',
                      }}
                    />
                  )}

                  <div className="relative z-10 w-full flex items-center justify-center">
                    <ArtNovaLogo
                      svgRef={mainLogoSvgRef}
                      brandName={identity.brandName}
                      subtitle={identity.subtitle}
                      concept={config.concept}
                      concepts={concepts}
                      layout={config.layout}
                      surface={config.surface}
                      paletteId={config.paletteId}
                      palettes={palettes}
                      fontPairId={config.fontPairId}
                      customAccent={config.customAccent}
                      showSubtitle={config.showSubtitle}
                      letterSpacing={config.letterSpacing}
                      strokeWeight={config.strokeWeight}
                      className={
                        config.layout === 'mark'
                          ? 'w-40 h-40 md:w-48 md:h-48 transition-transform duration-200'
                          : config.layout === 'stacked'
                            ? 'w-full max-w-[320px] h-auto transition-transform duration-200'
                            : 'w-full max-w-[460px] h-auto transition-transform duration-200'
                      }
                    />
                  </div>
                </div>

                {/* Stage Export Footer Bar */}
                <div className="px-5 py-4 border-t border-black/8 bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadSvg(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#121214] text-[#F6F4EF] rounded-lg hover:bg-[#2B2A28] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>SVG Transparent</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingAsset}
                      onClick={() => handleDownloadPng(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#141413] border border-black/12 rounded-lg hover:border-black/30 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <ImageDown className="w-3.5 h-3.5" />
                      <span>PNG 2048px</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingAsset}
                      onClick={() => handleDownloadPng(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#141413] border border-black/12 rounded-lg hover:border-black/30 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <ImageDown className="w-3.5 h-3.5" />
                      <span>PNG avec fond</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingAsset}
                      onClick={handleDownloadFavicon}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#141413] border border-black/12 rounded-lg hover:border-black/30 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#C29B57]" />
                      <span>Favicon 512px</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySvg}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#4B4944] hover:text-[#141413] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedSvg ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier SVG</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Studio Customization Inspector */}
              <aside className="lg:col-span-5 rounded-xl border border-black/10 bg-white p-6 flex flex-col justify-between gap-5">
                <div className="space-y-5">
                  {/* Concept Selector */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-[#141413]">
                        Direction créative
                      </label>
                      <span className="text-xs font-[family-name:var(--font-mono)] text-[#6E6B65] tabular-nums">
                        3 vecteurs
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {concepts.map((c) => {
                        const active = config.concept === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({...prev, concept: c.id}))
                            }
                            className={`w-full text-left px-3.5 py-2 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                              active
                                ? 'border-[#141413] bg-[#F6F4EF] text-[#141413]'
                                : 'border-black/8 bg-white text-[#5D5A54] hover:border-black/20 hover:text-[#141413]'
                            }`}
                          >
                            <div className="min-w-0 truncate">
                              <span className="text-xs font-[family-name:var(--font-mono)] mr-2 opacity-60 tabular-nums">
                                {c.code}
                              </span>
                              <span className="text-xs font-semibold">
                                {c.name}
                              </span>
                            </div>
                            <span className="text-xs text-[#6E6B65] shrink-0">
                              {active ? 'Actif' : 'Choisir'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Layout Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-[#141413] mb-2">
                      Format du logotype
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFECE6] rounded-lg">
                      {layouts.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({...prev, layout: l.id}))
                          }
                          className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            config.layout === l.id
                              ? 'bg-white text-[#141413] shadow-xs'
                              : 'text-[#5D5A54] hover:text-[#141413]'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Typography Pairing Selector */}
                  <div>
                    <label
                      htmlFor="font-pair-select"
                      className="block text-xs font-semibold text-[#141413] mb-2"
                    >
                      Paire typographique (Titres + Corps)
                    </label>
                    <select
                      id="font-pair-select"
                      value={config.fontPairId}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          fontPairId: e.target.value as LogoConfig['fontPairId'],
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-black/12 bg-[#FAF9F6] text-[#141413] focus:outline-none focus:border-[#141413] cursor-pointer"
                    >
                      {FONT_PAIRINGS.map((pair) => (
                        <option key={pair.id} value={pair.id}>
                          {pair.name} — {pair.vibe}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Palette Selector */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-[#141413]">
                        Palette chromatique
                      </label>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="custom-accent-picker"
                          className="text-xs text-[#6E6B65] cursor-pointer"
                        >
                          Accent :
                        </label>
                        <input
                          id="custom-accent-picker"
                          type="color"
                          value={accent}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              customAccent: e.target.value,
                            }))
                          }
                          aria-label="Couleur d'accent personnalisée"
                          className="w-6 h-6 rounded-sm border border-black/15 cursor-pointer bg-transparent p-0"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {palettes.slice(0, 4).map((pal) => {
                        const isSelected = config.paletteId === pal.id;
                        return (
                          <button
                            key={pal.id}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({
                                ...prev,
                                paletteId: pal.id,
                                customAccent: undefined,
                              }))
                            }
                            className={`text-left p-2 rounded-lg border transition-colors cursor-pointer flex items-center gap-2 ${
                              isSelected
                                ? 'border-[#141413] bg-[#F6F4EF]'
                                : 'border-black/8 hover:border-black/20'
                            }`}
                          >
                            <div className="flex -space-x-1 shrink-0">
                              <span
                                className="w-4 h-4 rounded-full border border-black/15"
                                style={{backgroundColor: pal.darkBg}}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-black/15"
                                style={{backgroundColor: pal.accent}}
                              />
                            </div>
                            <span className="text-xs font-medium text-[#141413] truncate">
                              {pal.name.split('&')[0].trim()}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Fine Precision Controls */}
                  <div className="space-y-3.5 pt-2 border-t border-black/8">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label
                          htmlFor="stroke-range"
                          className="font-medium text-[#141413]"
                        >
                          Épaisseur du tracé
                        </label>
                        <span className="font-[family-name:var(--font-mono)] text-[#6E6B65] tabular-nums">
                          {config.strokeWeight.toFixed(1)}px
                        </span>
                      </div>
                      <input
                        id="stroke-range"
                        type="range"
                        min={1.4}
                        max={2.6}
                        step={0.1}
                        value={config.strokeWeight}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            strokeWeight: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#141413] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label
                          htmlFor="tracking-range"
                          className="font-medium text-[#141413]"
                        >
                          Espacement des lettres
                        </label>
                        <span className="font-[family-name:var(--font-mono)] text-[#6E6B65] tabular-nums">
                          {config.letterSpacing > 0
                            ? `+${config.letterSpacing}`
                            : config.letterSpacing}
                        </span>
                      </div>
                      <input
                        id="tracking-range"
                        type="range"
                        min={-1}
                        max={5}
                        step={0.5}
                        value={config.letterSpacing}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            letterSpacing: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#141413] cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <label
                        htmlFor="toggle-subtitle"
                        className="text-xs font-medium text-[#141413] cursor-pointer"
                      >
                        Afficher le sous-titre ({identity.subtitle})
                      </label>
                      <button
                        id="toggle-subtitle"
                        type="button"
                        role="switch"
                        aria-checked={config.showSubtitle}
                        onClick={() =>
                          setConfig((prev) => ({
                            ...prev,
                            showSubtitle: !prev.showSubtitle,
                          }))
                        }
                        className={`w-10 h-5.5 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                          config.showSubtitle ? 'bg-[#121214]' : 'bg-black/15'
                        }`}
                      >
                        <span
                          className={`block w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                            config.showSubtitle
                              ? 'translate-x-4.5'
                              : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reset & Feedback Row */}
                <div className="pt-4 border-t border-black/8 flex items-center justify-between gap-4">
                  <div className="text-xs text-[#4B4944] min-h-[1rem] truncate">
                    {exportNotice ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#141413]">
                        <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">{exportNotice}</span>
                      </span>
                    ) : (
                      <span>
                        Encre active :{' '}
                        <span className="font-[family-name:var(--font-mono)] uppercase">
                          {ink}
                        </span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIdentity(DEFAULT_IDENTITY);
                      setPalettes(DEFAULT_BRAND_PALETTES);
                      setConcepts(DEFAULT_LOGO_CONCEPTS);
                      setConfig(DEFAULT_CONFIG);
                      notify('Studio réinitialisé');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5D5A54] hover:text-[#141413] transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Réinitialiser</span>
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <BrandVariations
          identity={identity}
          config={config}
          palettes={palettes}
          concepts={concepts}
          onSelectConcept={(concept) =>
            setConfig((prev) => ({...prev, concept}))
          }
          onSelectLayout={(layout) => setConfig((prev) => ({...prev, layout}))}
        />

        <BrandMockups
          identity={identity}
          config={config}
          palettes={palettes}
          concepts={concepts}
        />
      </main>

      <footer className="border-t border-black/8 py-8 bg-[#F6F4EF]">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6B65]">
          <p>
            ArtéNova Design Prod — Studio Génératif d&apos;Identité Visuelle
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              disabled={exportingAsset}
              onClick={handleExportBrandKit}
              className="font-medium text-[#141413] hover:underline cursor-pointer"
            >
              Exporter le Brand Kit complet (.zip)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
