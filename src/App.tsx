import {useEffect, useRef, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  FolderArchive,
  Grid3x3,
  ImageDown,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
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

type UiTheme = 'light' | 'dark';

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

function getInitialTheme(): UiTheme {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('artenova-ui-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export default function App() {
  const [theme, setTheme] = useState<UiTheme>(getInitialTheme);
  const [identity, setIdentity] = useState<BrandIdentity>(DEFAULT_IDENTITY);
  const [palettes, setPalettes] = useState<BrandPalette[]>(DEFAULT_BRAND_PALETTES);
  const [concepts, setConcepts] = useState<LogoConceptMeta[]>(DEFAULT_LOGO_CONCEPTS);
  const [config, setConfig] = useState<LogoConfig>(DEFAULT_CONFIG);

  const [copiedSvg, setCopiedSvg] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [exportingAsset, setExportingAsset] = useState(false);
  const mainLogoSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('artenova-ui-theme', theme);
  }, [theme]);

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
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#0D0D0F] text-[#141413] dark:text-[#F6F4EF] flex flex-col transition-colors duration-200 overflow-x-clip">
      {/* Top Bar Contract: 3 exact zones */}
      <header className="sticky top-0 z-30 bg-[#F6F4EF]/92 dark:bg-[#0D0D0F]/92 backdrop-blur-md border-b border-black/8 dark:border-white/8 transition-colors">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-3 sm:py-3.5 flex items-center justify-between gap-3 sm:gap-5 lg:gap-8">
          <a
            href="#generateur"
            className="font-[family-name:var(--font-display)] text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-[#141413] dark:text-[#F6F4EF] whitespace-nowrap shrink-0"
          >
            ArtéNova Design Prod
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium text-[#5D5A54] dark:text-[#A19D94]"
          >
            <a
              href="#generateur"
              className="hover:text-[#141413] dark:hover:text-[#F6F4EF] transition-colors whitespace-nowrap shrink-0"
            >
              Générateur
            </a>
            <a
              href="#studio"
              className="hover:text-[#141413] dark:hover:text-[#F6F4EF] transition-colors whitespace-nowrap shrink-0"
            >
              Studio
            </a>
            <a
              href="#declinaisons"
              className="hover:text-[#141413] dark:hover:text-[#F6F4EF] transition-colors whitespace-nowrap shrink-0"
            >
              Déclinaisons
            </a>
            <a
              href="#apercu-boutique"
              className="hover:text-[#141413] dark:hover:text-[#F6F4EF] transition-colors whitespace-nowrap shrink-0"
            >
              Aperçus
            </a>
          </nav>

          <button
            type="button"
            disabled={exportingAsset}
            onClick={handleExportBrandKit}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs font-semibold bg-[#121214] dark:bg-[#F6F4EF] text-[#F6F4EF] dark:text-[#121214] rounded-lg hover:bg-[#2B2A28] dark:hover:bg-[#E7E3DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] dark:focus-visible:outline-[#C29B57]"
          >
            <FolderArchive className="w-3.5 h-3.5 text-[#C29B57]" />
            <span className="sm:hidden">Brand Kit</span>
            <span className="hidden sm:inline">Exporter le Brand Kit</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero & Smart Multi-Source Generator */}
        <section id="generateur" className="pt-7 pb-5 sm:pt-10 sm:pb-6 lg:pt-12 lg:pb-8">
          <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 lg:gap-8 mb-7 sm:mb-8">
              <div className="max-w-3xl 2xl:max-w-4xl">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E6B65] dark:text-[#98938B] mb-2.5 sm:mb-3">
                  <span>Plateforme d&apos;Identité Visuelle</span>
                  <span aria-hidden="true">·</span>
                  <span>Design Génératif &amp; Architectural</span>
                  <span aria-hidden="true">·</span>
                  <span>Exportation Vectorielle Complète</span>
                </div>
                <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl 2xl:text-[3.35rem] font-semibold tracking-tight text-[#141413] dark:text-[#F6F4EF] leading-[1.08] text-balance mb-3">
                  Créez une identité de marque complète, du logotype au Brand Kit
                </h1>
                <p className="text-sm sm:text-base text-[#5D5A54] dark:text-[#A19D94] leading-relaxed max-w-2xl 2xl:max-w-3xl">
                  Partez d&apos;un nom et d&apos;un secteur, d&apos;une URL de
                  site web, d&apos;un croquis d&apos;inspiration ou d&apos;un
                  prompt libre pour orchestrer vos logos, palettes, typographies
                  et maquettes en temps réel.
                </p>
              </div>

              {/* Light / Dark Interface Contrast Switcher */}
              <div className="shrink-0 self-start">
                <div
                  role="group"
                  aria-label="Mode de contraste de l'interface"
                  className="inline-flex items-center p-1 bg-[#EAE7E0] dark:bg-[#1C1C20] border border-black/8 dark:border-white/10 rounded-lg"
                >
                  <button
                    type="button"
                    aria-pressed={theme === 'light'}
                    onClick={() => setTheme('light')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      theme === 'light'
                        ? 'bg-white text-[#141413] shadow-xs'
                        : 'text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Lumière claire</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={theme === 'dark'}
                    onClick={() => setTheme('dark')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-[#121214] text-[#F6F4EF] shadow-xs'
                        : 'text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5 text-[#C29B57]" />
                    <span>Contraste sombre</span>
                  </button>
                </div>
              </div>
            </div>

            <BrandGeneratorBar onIdentityGenerated={handleIdentityGenerated} />
          </div>
        </section>

        {/* Studio Workspace Split */}
        <section id="studio" className="pb-12 sm:pb-16 lg:pb-20">
          <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-stretch">
              {/* Dominant Focal Anchor: Logo Presentation Stage */}
              <div className="lg:col-span-7 2xl:col-span-8 flex flex-col rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#161619] overflow-hidden shadow-xs min-w-0">
                {/* Stage Toolbar */}
                <div className="px-4 sm:px-5 py-3.5 border-b border-black/8 dark:border-white/8 flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] dark:bg-[#1C1C20]">
                  <div className="text-xs text-[#5D5A54] dark:text-[#A19D94] min-w-0 truncate">
                    <span className="font-semibold text-[#141413] dark:text-[#F6F4EF]">
                      {identity.brandName}
                    </span>
                    <span
                      className="mx-2 text-black/25 dark:text-white/25"
                      aria-hidden="true"
                    >
                      ·
                    </span>
                    <span>
                      {activeConceptMeta.code}. {activeConceptMeta.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({...prev, showGrid: !prev.showGrid}))
                      }
                      aria-pressed={config.showGrid}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        config.showGrid
                          ? 'bg-[#121214] dark:bg-[#F6F4EF] text-[#F6F4EF] dark:text-[#121214] border-[#121214] dark:border-[#F6F4EF]'
                          : 'bg-white dark:bg-[#161619] text-[#4B4944] dark:text-[#C5C1B9] border-black/10 dark:border-white/12 hover:border-black/25 dark:hover:border-white/30'
                      }`}
                    >
                      <Grid3x3 className="w-3.5 h-3.5" />
                      <span>Grille</span>
                    </button>

                    <div className="inline-flex items-center p-0.5 bg-[#EAE7E0] dark:bg-[#232328] rounded-md">
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({...prev, surface: 'light'}))
                        }
                        className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                          config.surface === 'light'
                            ? 'bg-white text-[#141413] shadow-xs'
                            : 'text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF]'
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
                            : 'text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF]'
                        }`}
                      >
                        Sombre
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Live Vector Canvas */}
                <div
                  className={`relative flex-1 min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] 2xl:min-h-[480px] flex items-center justify-center p-6 sm:p-10 md:p-14 transition-colors duration-200 ${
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
                      className="pointer-events-none absolute inset-4 sm:inset-6 border border-dashed rounded-md"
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
                          ? 'w-36 h-36 sm:w-44 sm:h-44 2xl:w-52 2xl:h-52 transition-transform duration-200'
                          : config.layout === 'stacked'
                            ? 'w-full max-w-[260px] sm:max-w-[320px] 2xl:max-w-[360px] h-auto transition-transform duration-200'
                            : 'w-full max-w-[340px] sm:max-w-[460px] 2xl:max-w-[540px] h-auto transition-transform duration-200'
                      }
                    />
                  </div>
                </div>

                {/* Stage Export Footer Bar */}
                <div className="px-4 sm:px-5 py-4 border-t border-black/8 dark:border-white/8 bg-[#FAF9F6] dark:bg-[#1C1C20] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadSvg(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#121214] dark:bg-[#F6F4EF] text-[#F6F4EF] dark:text-[#121214] rounded-lg hover:bg-[#2B2A28] dark:hover:bg-[#E7E3DA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>SVG Transparent</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingAsset}
                      onClick={() => handleDownloadPng(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white dark:bg-[#161619] text-[#141413] dark:text-[#F6F4EF] border border-black/12 dark:border-white/12 rounded-lg hover:border-black/30 dark:hover:border-white/30 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <ImageDown className="w-3.5 h-3.5" />
                      <span>PNG 2048px</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingAsset}
                      onClick={() => handleDownloadPng(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white dark:bg-[#161619] text-[#141413] dark:text-[#F6F4EF] border border-black/12 dark:border-white/12 rounded-lg hover:border-black/30 dark:hover:border-white/30 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <ImageDown className="w-3.5 h-3.5" />
                      <span>PNG avec fond</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingAsset}
                      onClick={handleDownloadFavicon}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white dark:bg-[#161619] text-[#141413] dark:text-[#F6F4EF] border border-black/12 dark:border-white/12 rounded-lg hover:border-black/30 dark:hover:border-white/30 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#C29B57]" />
                      <span>Favicon 512px</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySvg}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#4B4944] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedSvg ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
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
              <aside className="lg:col-span-5 2xl:col-span-4 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#161619] p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-5">
                  {/* Concept Selector */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-[#141413] dark:text-[#F6F4EF]">
                        Direction créative
                      </label>
                      <span className="text-xs font-[family-name:var(--font-mono)] text-[#6E6B65] dark:text-[#98938B] tabular-nums">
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
                                ? 'border-[#141413] dark:border-[#C29B57] bg-[#F6F4EF] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF]'
                                : 'border-black/8 dark:border-white/10 bg-white dark:bg-[#161619] text-[#5D5A54] dark:text-[#A19D94] hover:border-black/20 dark:hover:border-white/25 hover:text-[#141413] dark:hover:text-[#F6F4EF]'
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
                            <span className="text-xs text-[#6E6B65] dark:text-[#C29B57] shrink-0">
                              {active ? 'Actif' : 'Choisir'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Layout Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-2">
                      Format du logotype
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFECE6] dark:bg-[#232328] rounded-lg">
                      {layouts.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({...prev, layout: l.id}))
                          }
                          className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            config.layout === l.id
                              ? 'bg-white dark:bg-[#121214] text-[#141413] dark:text-[#F6F4EF] shadow-xs'
                              : 'text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF]'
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
                      className="block text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] mb-2"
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
                      className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-black/12 dark:border-white/12 bg-[#FAF9F6] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F6F4EF] focus:outline-none focus:border-[#141413] dark:focus:border-[#C29B57] cursor-pointer"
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
                      <label className="text-xs font-semibold text-[#141413] dark:text-[#F6F4EF]">
                        Palette chromatique
                      </label>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="custom-accent-picker"
                          className="text-xs text-[#6E6B65] dark:text-[#98938B] cursor-pointer"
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
                          className="w-6 h-6 rounded-sm border border-black/15 dark:border-white/20 cursor-pointer bg-transparent p-0"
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
                                ? 'border-[#141413] dark:border-[#C29B57] bg-[#F6F4EF] dark:bg-[#1C1C20]'
                                : 'border-black/8 dark:border-white/10 hover:border-black/20 dark:hover:border-white/25'
                            }`}
                          >
                            <div className="flex -space-x-1 shrink-0">
                              <span
                                className="w-4 h-4 rounded-full border border-black/15 dark:border-white/20"
                                style={{backgroundColor: pal.darkBg}}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-black/15 dark:border-white/20"
                                style={{backgroundColor: pal.accent}}
                              />
                            </div>
                            <span className="text-xs font-medium text-[#141413] dark:text-[#F6F4EF] truncate">
                              {pal.name.split('&')[0].trim()}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Fine Precision Controls */}
                  <div className="space-y-3.5 pt-2 border-t border-black/8 dark:border-white/8">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label
                          htmlFor="stroke-range"
                          className="font-medium text-[#141413] dark:text-[#F6F4EF]"
                        >
                          Épaisseur du tracé
                        </label>
                        <span className="font-[family-name:var(--font-mono)] text-[#6E6B65] dark:text-[#98938B] tabular-nums">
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
                        className="w-full accent-[#141413] dark:accent-[#C29B57] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label
                          htmlFor="tracking-range"
                          className="font-medium text-[#141413] dark:text-[#F6F4EF]"
                        >
                          Espacement des lettres
                        </label>
                        <span className="font-[family-name:var(--font-mono)] text-[#6E6B65] dark:text-[#98938B] tabular-nums">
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
                        className="w-full accent-[#141413] dark:accent-[#C29B57] cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <label
                        htmlFor="toggle-subtitle"
                        className="text-xs font-medium text-[#141413] dark:text-[#F6F4EF] cursor-pointer"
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
                          config.showSubtitle
                            ? 'bg-[#121214] dark:bg-[#C29B57]'
                            : 'bg-black/15 dark:bg-white/20'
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
                <div className="pt-4 border-t border-black/8 dark:border-white/8 flex items-center justify-between gap-4">
                  <div className="text-xs text-[#4B4944] dark:text-[#A19D94] min-h-[1rem] truncate">
                    {exportNotice ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#141413] dark:text-[#F6F4EF]">
                        <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{exportNotice}</span>
                      </span>
                    ) : (
                      <span>
                        Encre active :{' '}
                        <span className="font-[family-name:var(--font-mono)] uppercase text-[#141413] dark:text-[#F6F4EF]">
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
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF] transition-colors cursor-pointer shrink-0"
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

      <footer className="border-t border-black/8 dark:border-white/8 py-8 bg-[#F6F4EF] dark:bg-[#0D0D0F] transition-colors">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6B65] dark:text-[#98938B]">
          <p>
            ArtéNova Design Prod — Studio Génératif d&apos;Identité Visuelle
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              disabled={exportingAsset}
              onClick={handleExportBrandKit}
              className="font-medium text-[#141413] dark:text-[#F6F4EF] hover:underline cursor-pointer"
            >
              Exporter le Brand Kit complet (.zip)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
