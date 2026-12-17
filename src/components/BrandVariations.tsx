import React from 'react';
import {
  BrandIdentity,
  BrandPalette,
  LogoConfig,
  LogoConceptId,
  LogoConceptMeta,
  LogoLayout,
} from '../types/brand';
import {hexToRgbString} from '../utils/exportLogo';
import {
  ArtNovaLogo,
  resolveFontPairing,
  resolvePaletteColors,
} from './ArtNovaLogo';

interface BrandVariationsProps {
  identity: BrandIdentity;
  config: LogoConfig;
  palettes: BrandPalette[];
  concepts: LogoConceptMeta[];
  onSelectConcept: (concept: LogoConceptId) => void;
  onSelectLayout: (layout: LogoLayout) => void;
}

export const BrandVariations: React.FC<BrandVariationsProps> = ({
  identity,
  config,
  palettes,
  concepts,
  onSelectConcept,
  onSelectLayout,
}) => {
  const {palette, ink, bg, accent, muted} = resolvePaletteColors(
    config.paletteId,
    config.surface,
    config.customAccent,
    palettes
  );
  const fontPair = resolveFontPairing(config.fontPairId);

  const layouts: {id: LogoLayout; label: string; usage: string}[] = [
    {
      id: 'horizontal',
      label: 'Version Horizontale',
      usage: 'Barre de navigation web, factures et signatures email',
    },
    {
      id: 'stacked',
      label: 'Version Empilée',
      usage: 'Coffrets, écrans de chargement, vitrines et réseaux sociaux',
    },
    {
      id: 'mark',
      label: 'Icône Seule',
      usage: 'Favicon, avatar carré, broderie textile et sceau minimal',
    },
  ];

  const colorSwatches = [
    {label: 'Encre principale', hex: ink},
    {label: 'Surface active', hex: bg},
    {label: 'Accent signature', hex: accent},
    {label: 'Encre secondaire', hex: muted},
  ];

  return (
    <>
      {/* Section 2: 3 Concepts + 3 Lockup Variations */}
      <section
        id="declinaisons"
        className="py-12 sm:py-16 lg:py-24 border-t border-black/8 dark:border-white/8"
      >
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 lg:mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#6E6B65] dark:text-[#98938B] mb-2">
                Architecture de marque · 3 propositions vectorielles pour{' '}
                <span className="text-[#141413] dark:text-[#F6F4EF] font-semibold">
                  {identity.brandName}
                </span>
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#141413] dark:text-[#F6F4EF] text-balance">
                Trois directions créatives adaptées à votre positionnement
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5D5A54] dark:text-[#A19D94] max-w-md leading-relaxed">
              {identity.brandStory}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10 lg:mb-14">
            {concepts.map((item) => {
              const isSelected = config.concept === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectConcept(item.id)}
                  className={`text-left rounded-xl border transition-all duration-150 overflow-hidden cursor-pointer flex flex-col ${
                    isSelected
                      ? 'border-[#141413] dark:border-[#C29B57] bg-white dark:bg-[#161619] shadow-sm ring-1 ring-[#141413] dark:ring-[#C29B57]'
                      : 'border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#161619]/75 hover:bg-white dark:hover:bg-[#161619] hover:border-black/25 dark:hover:border-white/25'
                  }`}
                >
                  <div
                    className="h-44 w-full flex items-center justify-center p-6 border-b border-black/6 dark:border-white/8"
                    style={{backgroundColor: bg}}
                  >
                    <ArtNovaLogo
                      brandName={identity.brandName}
                      subtitle={identity.subtitle}
                      concept={item.id}
                      archetype={item.archetype}
                      concepts={concepts}
                      layout="horizontal"
                      surface={config.surface}
                      paletteId={config.paletteId}
                      palettes={palettes}
                      fontPairId={config.fontPairId}
                      customAccent={config.customAccent}
                      showSubtitle={config.showSubtitle}
                      letterSpacing={config.letterSpacing}
                      strokeWeight={config.strokeWeight}
                      className="w-full max-w-[280px] h-auto"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-[family-name:var(--font-mono)] text-[#6E6B65] dark:text-[#98938B] tabular-nums">
                          {item.code} · {item.tagline}
                        </span>
                        {isSelected && (
                          <span className="text-xs font-semibold text-[#141413] dark:text-[#C29B57]">
                            Sélectionné
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-[#141413] dark:text-[#F6F4EF] mb-2">
                        {item.name}
                      </h3>
                      <p className="text-sm text-[#5D5A54] dark:text-[#A19D94] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Lockup Geometry Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {layouts.map((l) => {
              const isSelected = config.layout === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onSelectLayout(l.id)}
                  className={`text-left rounded-xl border p-6 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#141413] dark:border-[#C29B57] bg-white dark:bg-[#161619] shadow-xs'
                      : 'border-black/8 dark:border-white/10 bg-white/65 dark:bg-[#161619]/75 hover:bg-white dark:hover:bg-[#161619] hover:border-black/20 dark:hover:border-white/25'
                  }`}
                >
                  <div
                    className="h-32 rounded-lg flex items-center justify-center p-4 mb-4 border border-black/6 dark:border-white/8"
                    style={{backgroundColor: bg}}
                  >
                    <ArtNovaLogo
                      brandName={identity.brandName}
                      subtitle={identity.subtitle}
                      concept={config.concept}
                      concepts={concepts}
                      layout={l.id}
                      surface={config.surface}
                      paletteId={config.paletteId}
                      palettes={palettes}
                      fontPairId={config.fontPairId}
                      customAccent={config.customAccent}
                      showSubtitle={config.showSubtitle}
                      letterSpacing={config.letterSpacing}
                      strokeWeight={config.strokeWeight}
                      className={
                        l.id === 'mark'
                          ? 'w-16 h-16'
                          : l.id === 'stacked'
                            ? 'w-32 h-auto'
                            : 'w-52 h-auto'
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-[#141413] dark:text-[#F6F4EF]">
                      {l.label}
                    </h4>
                    {isSelected && (
                      <span className="text-xs font-medium text-[#6E6B65] dark:text-[#C29B57]">
                        Actif
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5D5A54] dark:text-[#A19D94] leading-relaxed">
                    {l.usage}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Brand Guidelines / Charte Graphique Automatisée */}
      <section
        id="charte"
        className="py-12 sm:py-16 lg:py-24 border-t border-black/8 dark:border-white/8"
      >
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-medium text-[#6E6B65] dark:text-[#98938B]">
                Charte graphique automatisée · {identity.sector}
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#141413] dark:text-[#F6F4EF] text-balance">
                Constantes chromatiques, espacement et typographie
              </h2>
              <p className="text-sm text-[#5D5A54] dark:text-[#A19D94] leading-relaxed">
                Chaque déclinaison de{' '}
                <strong className="font-semibold text-[#141413] dark:text-[#F6F4EF]">
                  {identity.brandName}
                </strong>{' '}
                respecte une zone d&apos;exclusion minimale de{' '}
                <span className="font-[family-name:var(--font-mono)] text-[#141413] dark:text-[#F6F4EF]">
                  1× module d&apos;emblème
                </span>{' '}
                sur les quatre côtés, avec une taille minimale recommandée de
                120px à l&apos;écran et 28mm à l&apos;impression.
              </p>

              {/* Safe Zone Diagram */}
              <div className="pt-2">
                <div
                  className="rounded-xl border border-black/10 dark:border-white/10 p-6 flex items-center justify-center relative"
                  style={{backgroundColor: bg}}
                >
                  <div
                    className="border border-dashed px-6 py-4 relative"
                    style={{
                      borderColor: accent,
                    }}
                  >
                    <span
                      className="absolute -top-2.5 left-3 px-1.5 text-[10px] font-[family-name:var(--font-mono)]"
                      style={{backgroundColor: bg, color: accent}}
                    >
                      Marge 1×
                    </span>
                    <ArtNovaLogo
                      brandName={identity.brandName}
                      subtitle={identity.subtitle}
                      concept={config.concept}
                      concepts={concepts}
                      layout="horizontal"
                      surface={config.surface}
                      paletteId={config.paletteId}
                      palettes={palettes}
                      fontPairId={config.fontPairId}
                      customAccent={config.customAccent}
                      showSubtitle={config.showSubtitle}
                      letterSpacing={config.letterSpacing}
                      strokeWeight={config.strokeWeight}
                      className="w-56 h-auto"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8">
              {/* Color Swatches with HEX & RGB */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {colorSwatches.map((swatch) => (
                  <div
                    key={swatch.label}
                    className="rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#161619] overflow-hidden"
                  >
                    <div
                      className="h-20 w-full border-b border-black/8 dark:border-white/8"
                      style={{backgroundColor: swatch.hex}}
                    />
                    <div className="p-3 space-y-0.5">
                      <p className="text-xs font-semibold text-[#141413] dark:text-[#F6F4EF]">
                        {swatch.label}
                      </p>
                      <p className="text-xs font-[family-name:var(--font-mono)] text-[#141413] dark:text-[#E5E1D8] uppercase tabular-nums">
                        {swatch.hex}
                      </p>
                      <p className="text-[11px] font-[family-name:var(--font-mono)] text-[#6E6B65] dark:text-[#98938B] tabular-nums">
                        {hexToRgbString(swatch.hex)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Typography & Spec Table */}
              <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#161619] divide-y divide-black/8 dark:divide-white/8">
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#6E6B65] dark:text-[#98938B]">
                      Typographie de marque (Titres &amp; Logotype)
                    </p>
                    <p
                      className="text-2xl font-semibold text-[#141413] dark:text-[#F6F4EF]"
                      style={{fontFamily: fontPair.displayFamily}}
                    >
                      {fontPair.displayLabel} · {fontPair.vibe}
                    </p>
                  </div>
                  <span className="text-xs font-[family-name:var(--font-mono)] text-[#5D5A54] dark:text-[#A19D94] tabular-nums">
                    600 / 500{fontPair.supportsItalic ? 'i' : ''}
                  </span>
                </div>

                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#6E6B65] dark:text-[#98938B]">
                      Typographie d&apos;interface &amp; corps de texte
                    </p>
                    <p
                      className="text-base font-semibold tracking-wide text-[#141413] dark:text-[#F6F4EF]"
                      style={{fontFamily: fontPair.bodyFamily}}
                    >
                      {fontPair.bodyLabel} · Lisibilité UI &amp; Cartels
                    </p>
                  </div>
                  <span className="text-xs font-[family-name:var(--font-mono)] text-[#5D5A54] dark:text-[#A19D94] tabular-nums">
                    Chasse{' '}
                    {config.letterSpacing > 0
                      ? `+${config.letterSpacing}`
                      : config.letterSpacing}
                  </span>
                </div>

                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#6E6B65] dark:text-[#98938B]">
                      Palette active &amp; épaisseur architecturale
                    </p>
                    <p className="text-sm font-medium text-[#141413] dark:text-[#F6F4EF]">
                      {palette.name} — Trait{' '}
                      <span className="font-[family-name:var(--font-mono)] tabular-nums">
                        {config.strokeWeight.toFixed(1)}px
                      </span>
                    </p>
                  </div>
                  <span className="text-xs font-[family-name:var(--font-mono)] text-[#5D5A54] dark:text-[#A19D94] tabular-nums">
                    SVG + PNG 2048px + ZIP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
