import React, {useState} from 'react';
import {Lock, Search, ShoppingBag, User} from 'lucide-react';
import {
  BrandIdentity,
  BrandPalette,
  LogoConfig,
  LogoConceptMeta,
  SurfaceTone,
} from '../types/brand';
import {
  ArtNovaLogo,
  resolveFontPairing,
  resolvePaletteColors,
} from './ArtNovaLogo';

interface BrandMockupsProps {
  identity: BrandIdentity;
  config: LogoConfig;
  palettes: BrandPalette[];
  concepts: LogoConceptMeta[];
}

export const BrandMockups: React.FC<BrandMockupsProps> = ({
  identity,
  config,
  palettes,
  concepts,
}) => {
  const [storeSurface, setStoreSurface] = useState<SurfaceTone>(config.surface);
  const {bg, ink, muted, accent} = resolvePaletteColors(
    config.paletteId,
    storeSurface,
    config.customAccent,
    palettes
  );
  const fontPair = resolveFontPairing(config.fontPairId);

  const darkColors = resolvePaletteColors(
    config.paletteId,
    'dark',
    config.customAccent,
    palettes
  );
  const lightColors = resolvePaletteColors(
    config.paletteId,
    'light',
    config.customAccent,
    palettes
  );

  const displayUrl =
    identity.websiteUrl?.trim() || 'https://artenova-shop-ecommerce.vercel.app/';

  return (
    <section
      id="apercu-boutique"
      className="py-12 sm:py-16 lg:py-24 border-t border-black/8 dark:border-white/8"
    >
      <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-medium text-[#6E6B65] dark:text-[#98938B] mb-2">
              Studio de mockups · {identity.brandName}
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#141413] dark:text-[#F6F4EF] text-balance">
              Votre identité appliquée au digital, à l&apos;imprimé et aux réseaux
            </h2>
          </div>

          <div className="inline-flex items-center p-1 bg-[#EAE7E0] dark:bg-[#232328] rounded-lg self-start shrink-0">
            <button
              type="button"
              onClick={() => setStoreSurface('light')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                storeSurface === 'light'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF]'
              }`}
            >
              Interface claire
            </button>
            <button
              type="button"
              onClick={() => setStoreSurface('dark')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                storeSurface === 'dark'
                  ? 'bg-[#121214] text-[#F6F4EF] shadow-xs'
                  : 'text-[#5D5A54] dark:text-[#A19D94] hover:text-[#141413] dark:hover:text-[#F6F4EF]'
              }`}
            >
              Interface sombre
            </button>
          </div>
        </div>

        {/* Live Storefront / Web Header Browser Frame */}
        <div className="rounded-xl border border-black/10 dark:border-white/10 overflow-hidden bg-white dark:bg-[#161619] shadow-sm mb-8">
          <div className="bg-[#EFECE6] dark:bg-[#1C1C20] border-b border-black/8 dark:border-white/8 px-3 sm:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center gap-2.5 bg-white/90 dark:bg-[#121214] border border-black/8 dark:border-white/10 rounded-md px-3 py-1.5 max-w-full sm:max-w-xs min-w-0">
              <div
                className="w-4 h-4 rounded-xs flex items-center justify-center shrink-0"
                style={{backgroundColor: darkColors.bg}}
              >
                <ArtNovaLogo
                  brandName={identity.brandName}
                  concept={config.concept}
                  concepts={concepts}
                  layout="mark"
                  surface="dark"
                  paletteId={config.paletteId}
                  palettes={palettes}
                  fontPairId={config.fontPairId}
                  customAccent={config.customAccent}
                  strokeWeight={config.strokeWeight}
                  className="w-3 h-3"
                />
              </div>
              <span className="text-xs font-medium text-[#141413] dark:text-[#F6F4EF] truncate">
                {identity.brandName} — {identity.sector}
              </span>
            </div>

            <div className="flex items-center gap-2 bg-white dark:bg-[#121214] border border-black/8 dark:border-white/10 rounded-md px-3 py-1.5 w-full sm:w-auto sm:flex-1 sm:max-w-md min-w-0">
              <Lock className="w-3.5 h-3.5 text-[#6E6B65] dark:text-[#98938B] shrink-0" />
              <span className="text-xs font-[family-name:var(--font-mono)] text-[#4B4944] dark:text-[#C5C1B9] truncate min-w-0">
                {displayUrl}
              </span>
            </div>
          </div>

          {/* Storefront Viewport */}
          <div
            className="transition-colors duration-200"
            style={{
              backgroundColor: bg,
              color: ink,
              fontFamily: fontPair.bodyFamily,
            }}
          >
            {/* Simulated E-Commerce / Brand Navbar */}
            <div
              className="px-6 md:px-10 py-4 border-b flex items-center justify-between gap-6"
              style={{
                borderColor:
                  storeSurface === 'dark'
                    ? 'rgba(255,255,255,0.09)'
                    : 'rgba(0,0,0,0.08)',
              }}
            >
              <div className="shrink-0">
                <ArtNovaLogo
                  brandName={identity.brandName}
                  subtitle={identity.subtitle}
                  concept={config.concept}
                  concepts={concepts}
                  layout="horizontal"
                  surface={storeSurface}
                  paletteId={config.paletteId}
                  palettes={palettes}
                  fontPairId={config.fontPairId}
                  customAccent={config.customAccent}
                  showSubtitle={false}
                  letterSpacing={config.letterSpacing}
                  strokeWeight={config.strokeWeight}
                  className="h-9 md:h-10 w-auto"
                />
              </div>

              <div
                className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wide"
                style={{color: muted}}
              >
                <span>Collections</span>
                <span>Nouveautés</span>
                <span>Maison</span>
                <span>À propos</span>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <Search className="w-4 h-4 opacity-80" />
                <User className="w-4 h-4 opacity-80" />
                <div className="flex items-center gap-1.5 text-xs font-medium tabular-nums">
                  <ShoppingBag className="w-4 h-4" />
                  <span>2</span>
                </div>
              </div>
            </div>

            {/* Simulated Editorial Hero */}
            <div className="px-6 md:px-10 py-12 md:py-16 grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-4">
                <p
                  className="text-xs font-medium tracking-widest uppercase"
                  style={{color: accent}}
                >
                  {identity.sector} · {identity.subtitle}
                </p>
                <h3
                  className="text-3xl md:text-5xl font-semibold leading-tight text-balance"
                  style={{fontFamily: fontPair.displayFamily}}
                >
                  {identity.tagline}
                </h3>
                <p
                  className="text-sm max-w-lg leading-relaxed"
                  style={{color: muted}}
                >
                  {identity.brandStory}
                </p>
                <div className="pt-2">
                  <span
                    className="inline-block px-5 py-2.5 text-xs font-semibold tracking-wider uppercase rounded-md"
                    style={{
                      backgroundColor: ink,
                      color: bg,
                    }}
                  >
                    Explorer {identity.brandName}
                  </span>
                </div>
              </div>

              <div className="md:col-span-5 flex justify-center">
                <div
                  className="w-full max-w-xs aspect-[4/3] rounded-lg border flex flex-col items-center justify-center p-8 text-center"
                  style={{
                    borderColor:
                      storeSurface === 'dark'
                        ? 'rgba(255,255,255,0.1)'
                        : 'rgba(0,0,0,0.08)',
                    backgroundColor:
                      storeSurface === 'dark'
                        ? 'rgba(255,255,255,0.03)'
                        : 'rgba(0,0,0,0.025)',
                  }}
                >
                  <ArtNovaLogo
                    brandName={identity.brandName}
                    subtitle={identity.subtitle}
                    concept={config.concept}
                    concepts={concepts}
                    layout="stacked"
                    surface={storeSurface}
                    paletteId={config.paletteId}
                    palettes={palettes}
                    fontPairId={config.fontPairId}
                    customAccent={config.customAccent}
                    showSubtitle={true}
                    letterSpacing={config.letterSpacing}
                    strokeWeight={config.strokeWeight}
                    className="w-48 h-auto"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Brand Touchpoints: Packaging/Business Card, Woven Tag, Mobile/Favicon, Social Media Kit */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 xl:gap-6">
          {/* Touchpoint 1: Rigid Packaging Box & Business Card */}
          <div className="rounded-xl border border-black/8 dark:border-white/10 bg-white dark:bg-[#161619] overflow-hidden">
            <div
              className="aspect-[4/3] flex items-center justify-center p-6 relative"
              style={{backgroundColor: darkColors.bg}}
            >
              <div
                className="w-48 h-36 rounded-md border flex items-center justify-center p-5 shadow-2xl"
                style={{
                  backgroundColor: darkColors.bg,
                  borderColor: 'rgba(255,255,255,0.14)',
                }}
              >
                <ArtNovaLogo
                  brandName={identity.brandName}
                  subtitle={identity.subtitle}
                  concept={config.concept}
                  concepts={concepts}
                  layout="stacked"
                  surface="dark"
                  paletteId={config.paletteId}
                  palettes={palettes}
                  fontPairId={config.fontPairId}
                  customAccent={config.customAccent}
                  showSubtitle={true}
                  letterSpacing={config.letterSpacing}
                  strokeWeight={config.strokeWeight}
                  className="w-32 h-auto"
                />
              </div>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#6E6B65] dark:text-[#98938B] mb-1">
                Packaging · Marquage à chaud
              </p>
              <h3 className="text-sm font-semibold text-[#141413] dark:text-[#F6F4EF]">
                Coffret rigide &amp; carte de visite
              </h3>
            </div>
          </div>

          {/* Touchpoint 2: Woven Garment / Product Label */}
          <div className="rounded-xl border border-black/8 dark:border-white/10 bg-white dark:bg-[#161619] overflow-hidden">
            <div className="aspect-[4/3] flex items-center justify-center p-6 bg-[#E8E4DC] dark:bg-[#23221F]">
              <div
                className="w-36 h-40 rounded-sm border border-dashed flex flex-col items-center justify-between py-4 px-3 shadow-md"
                style={{
                  backgroundColor: lightColors.bg,
                  borderColor: 'rgba(20,20,19,0.22)',
                }}
              >
                <div className="w-2.5 h-2.5 rounded-full border border-black/25 bg-[#E8E4DC]" />
                <ArtNovaLogo
                  brandName={identity.brandName}
                  subtitle={identity.subtitle}
                  concept={config.concept}
                  concepts={concepts}
                  layout="stacked"
                  surface="light"
                  paletteId={config.paletteId}
                  palettes={palettes}
                  fontPairId={config.fontPairId}
                  customAccent={config.customAccent}
                  showSubtitle={true}
                  letterSpacing={config.letterSpacing}
                  strokeWeight={config.strokeWeight}
                  className="w-24 h-auto"
                />
                <span
                  className="text-[9px] font-[family-name:var(--font-mono)] tracking-widest uppercase truncate max-w-full"
                  style={{color: lightColors.muted}}
                >
                  {identity.subtitle}
                </span>
              </div>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#6E6B65] dark:text-[#98938B] mb-1">
                Textile &amp; Produit · Étiquette
              </p>
              <h3 className="text-sm font-semibold text-[#141413] dark:text-[#F6F4EF]">
                Griffe tissée &amp; étiquette volante
              </h3>
            </div>
          </div>

          {/* Touchpoint 3: Mobile App Icon & Browser Favicon */}
          <div className="rounded-xl border border-black/8 dark:border-white/10 bg-white dark:bg-[#161619] overflow-hidden">
            <div className="aspect-[4/3] bg-[#F2F0EB] dark:bg-[#1E1E22] flex items-center justify-center gap-4 p-6">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center p-3 shadow-lg"
                style={{backgroundColor: darkColors.bg}}
              >
                <ArtNovaLogo
                  brandName={identity.brandName}
                  concept={config.concept}
                  concepts={concepts}
                  layout="mark"
                  surface="dark"
                  paletteId={config.paletteId}
                  palettes={palettes}
                  fontPairId={config.fontPairId}
                  customAccent={config.customAccent}
                  strokeWeight={config.strokeWeight}
                  className="w-12 h-12"
                />
              </div>
              <div
                className="w-20 h-20 rounded-2xl border border-black/10 flex items-center justify-center p-3 shadow-sm"
                style={{backgroundColor: lightColors.bg}}
              >
                <ArtNovaLogo
                  brandName={identity.brandName}
                  concept={config.concept}
                  concepts={concepts}
                  layout="mark"
                  surface="light"
                  paletteId={config.paletteId}
                  palettes={palettes}
                  fontPairId={config.fontPairId}
                  customAccent={config.customAccent}
                  strokeWeight={config.strokeWeight}
                  className="w-12 h-12"
                />
              </div>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#6E6B65] dark:text-[#98938B] mb-1">
                Digital · 512×512 px &amp; Favicon
              </p>
              <h3 className="text-sm font-semibold text-[#141413] dark:text-[#F6F4EF]">
                Icône mobile &amp; onglet navigateur
              </h3>
            </div>
          </div>

          {/* Touchpoint 4: Social Media Kit (Banner + Avatar) */}
          <div className="rounded-xl border border-black/8 dark:border-white/10 bg-white dark:bg-[#161619] overflow-hidden">
            <div className="aspect-[4/3] bg-[#EAE7E0] dark:bg-[#1E1E22] p-5 flex flex-col justify-center">
              <div className="rounded-lg overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-[#161619] shadow-sm">
                <div
                  className="h-16 px-4 flex items-center justify-center"
                  style={{backgroundColor: darkColors.bg}}
                >
                  <ArtNovaLogo
                    brandName={identity.brandName}
                    subtitle={identity.subtitle}
                    concept={config.concept}
                    concepts={concepts}
                    layout="horizontal"
                    surface="dark"
                    paletteId={config.paletteId}
                    palettes={palettes}
                    fontPairId={config.fontPairId}
                    customAccent={config.customAccent}
                    showSubtitle={false}
                    letterSpacing={config.letterSpacing}
                    strokeWeight={config.strokeWeight}
                    className="h-6 w-auto"
                  />
                </div>
                <div className="px-3 pb-3 pt-2 flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 -mt-6 rounded-full border-2 border-white dark:border-[#161619] flex items-center justify-center p-1.5 shadow-xs shrink-0"
                    style={{backgroundColor: darkColors.bg}}
                  >
                    <ArtNovaLogo
                      brandName={identity.brandName}
                      concept={config.concept}
                      concepts={concepts}
                      layout="mark"
                      surface="dark"
                      paletteId={config.paletteId}
                      palettes={palettes}
                      fontPairId={config.fontPairId}
                      customAccent={config.customAccent}
                      strokeWeight={config.strokeWeight}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#141413] dark:text-[#F6F4EF] truncate">
                      {identity.brandName}
                    </p>
                    <p className="text-[10px] text-[#6E6B65] dark:text-[#98938B] truncate">
                      {identity.sector}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#6E6B65] dark:text-[#98938B] mb-1">
                Social Kit · Bannière &amp; Avatar
              </p>
              <h3 className="text-sm font-semibold text-[#141413] dark:text-[#F6F4EF]">
                Kit réseaux sociaux
              </h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
