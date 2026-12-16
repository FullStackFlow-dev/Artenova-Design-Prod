import React from 'react';
import {
  BrandPalette,
  DEFAULT_BRAND_PALETTES,
  DEFAULT_LOGO_CONCEPTS,
  EmblemArchetype,
  FONT_PAIRINGS,
  FontPairId,
  FontPairing,
  LogoConceptId,
  LogoConceptMeta,
  LogoLayout,
  SurfaceTone,
} from '../types/brand';

export interface ArtNovaLogoProps {
  brandName?: string;
  subtitle?: string;
  concept?: LogoConceptId;
  archetype?: EmblemArchetype;
  concepts?: LogoConceptMeta[];
  layout?: LogoLayout;
  surface?: SurfaceTone;
  paletteId?: string;
  palettes?: BrandPalette[];
  fontPairId?: FontPairId;
  customAccent?: string;
  showSubtitle?: boolean;
  letterSpacing?: number;
  strokeWeight?: number;
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
}

export function resolvePaletteColors(
  paletteId = 'obsidienne-or',
  surface: SurfaceTone = 'light',
  customAccent?: string,
  palettes: BrandPalette[] = DEFAULT_BRAND_PALETTES
) {
  const palette =
    palettes.find((p) => p.id === paletteId) ??
    palettes[0] ??
    DEFAULT_BRAND_PALETTES[0];
  const ink = surface === 'dark' ? palette.darkInk : palette.lightInk;
  const muted = surface === 'dark' ? palette.darkMuted : palette.lightMuted;
  const bg = surface === 'dark' ? palette.darkBg : palette.lightBg;
  const accent = customAccent || palette.accent;
  return {palette, ink, muted, bg, accent};
}

export function resolveFontPairing(fontPairId: FontPairId = 'cormorant-jakarta'): FontPairing {
  return (
    FONT_PAIRINGS.find((f) => f.id === fontPairId) ?? FONT_PAIRINGS[0]
  );
}

export function extractBrandInitials(brandName: string): string {
  const cleaned = brandName.trim();
  if (!cleaned) return 'AN';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  const camelMatch = cleaned.match(/[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+/g);
  if (camelMatch && camelMatch.length >= 2) {
    return (camelMatch[0][0] + camelMatch[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function splitBrandDisplay(brandName: string): {
  lead: string;
  accentWord: string;
} {
  const cleaned = brandName.trim() || 'ArtéNova';
  // Special handling for CamelCase compounds like "ArtéNova" or "ArtéNova Shop"
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) {
    const camel = cleaned.match(/^([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿéèêëàâäîïôöùûüç]+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿéèêëàâäîïôöùûüç]+)$/);
    if (camel) {
      return {lead: camel[1], accentWord: camel[2]};
    }
    return {lead: cleaned, accentWord: ''};
  }

  // Multi-word: check if first word is CamelCase like "ArtéNova Shop" -> display "ArtéNova" cleanly or split last word
  if (parts.length === 2 && parts[0].toLowerCase() === 'arténova') {
    return {lead: 'Arté', accentWord: 'Nova'};
  }

  const last = parts[parts.length - 1];
  const lead = parts.slice(0, -1).join(' ') + ' ';
  return {lead, accentWord: last};
}

export function getArchetypeForConcept(
  concept: LogoConceptId,
  concepts: LogoConceptMeta[] = DEFAULT_LOGO_CONCEPTS,
  explicitArchetype?: EmblemArchetype
): EmblemArchetype {
  if (explicitArchetype) return explicitArchetype;
  const found = concepts.find((c) => c.id === concept);
  if (found?.archetype) return found.archetype;
  if (concept === 'monogramme-an') return 'octagon';
  if (concept === 'atelier-epure') return 'orbit';
  return 'arch';
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getEmblemSvgMarkup(
  archetype: EmblemArchetype,
  ink: string,
  accent: string,
  strokeWeight: number,
  initials = 'AN',
  displayFamily = '"Cormorant Garamond", Georgia, serif'
): string {
  const sw = strokeWeight;
  const safeInitials = escapeXml(initials.slice(0, 2));

  if (archetype === 'arch') {
    return `
      <path d="M 18 78 L 18 42 C 18 22.118 32.327 10 50 10 C 67.673 10 82 22.118 82 42 L 82 78" fill="none" stroke="${ink}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 31 78 L 47 28 L 63 78" fill="none" stroke="${ink}" stroke-width="${(sw * 1.05).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 35 58 L 69 58" fill="none" stroke="${accent}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round" />
      <path d="M 47 28 L 73 78" fill="none" stroke="${ink}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linecap="round" opacity="0.7" />
      <path d="M 50 16 Q 50.8 22.2 57 23 Q 50.8 23.8 50 30 Q 49.2 23.8 43 23 Q 49.2 22.2 50 16 Z" fill="${accent}" />
      <path d="M 12 84 L 88 84" fill="none" stroke="${ink}" stroke-width="${(sw * 0.7).toFixed(2)}" stroke-linecap="round" opacity="0.35" />
    `;
  }

  if (archetype === 'octagon') {
    return `
      <path d="M 50 8 L 88 26 L 88 74 L 50 92 L 12 74 L 12 26 Z" fill="none" stroke="${ink}" stroke-width="${(sw * 1.1).toFixed(2)}" stroke-linejoin="round" />
      <path d="M 50 15 L 81 30 L 81 70 L 50 85 L 19 70 L 19 30 Z" fill="none" stroke="${accent}" stroke-width="${(sw * 0.55).toFixed(2)}" stroke-linejoin="round" opacity="0.65" />
      <text x="50" y="61" text-anchor="middle" fill="${ink}" font-family="${escapeXml(displayFamily)}" font-weight="600" font-size="34" letter-spacing="1.5">${safeInitials}</text>
      <path d="M 50 18 Q 50.6 22.4 55 23 Q 50.6 23.6 50 28 Q 49.4 23.6 45 23 Q 49.4 22.4 50 18 Z" fill="${accent}" />
    `;
  }

  if (archetype === 'prism') {
    return `
      <polygon points="50,10 88,50 50,90 12,50" fill="none" stroke="${ink}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linejoin="round" />
      <polygon points="50,22 76,50 50,78 24,50" fill="none" stroke="${accent}" stroke-width="${(sw * 0.7).toFixed(2)}" stroke-linejoin="round" opacity="0.8" />
      <path d="M 50 10 L 50 22 M 50 78 L 50 90 M 12 50 L 24 50 M 76 50 L 88 50" stroke="${ink}" stroke-width="${(sw * 0.7).toFixed(2)}" opacity="0.45" />
      <text x="50" y="58" text-anchor="middle" fill="${ink}" font-family="${escapeXml(displayFamily)}" font-weight="600" font-size="24" letter-spacing="1">${safeInitials}</text>
    `;
  }

  if (archetype === 'crest') {
    return `
      <path d="M 20 18 L 80 18 L 80 54 C 80 73 50 88 50 88 C 50 88 20 73 20 54 Z" fill="none" stroke="${ink}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linejoin="round" />
      <path d="M 27 25 L 73 25 L 73 53 C 73 67 50 79 50 79 C 50 79 27 67 27 53 Z" fill="none" stroke="${accent}" stroke-width="${(sw * 0.6).toFixed(2)}" opacity="0.7" />
      <text x="50" y="58" text-anchor="middle" fill="${ink}" font-family="${escapeXml(displayFamily)}" font-weight="600" font-size="28" letter-spacing="1.5">${safeInitials}</text>
      <circle cx="50" cy="12" r="3" fill="${accent}" />
    `;
  }

  if (archetype === 'horizon') {
    return `
      <circle cx="50" cy="48" r="28" fill="none" stroke="${ink}" stroke-width="${(sw * 1.1).toFixed(2)}" />
      <path d="M 10 56 L 90 56" fill="none" stroke="${accent}" stroke-width="${(sw * 1.05).toFixed(2)}" stroke-linecap="round" />
      <path d="M 22 66 L 78 66" fill="none" stroke="${ink}" stroke-width="${(sw * 0.7).toFixed(2)}" stroke-linecap="round" opacity="0.55" />
      <path d="M 50 12 Q 51 20 59 21 Q 51 22 50 30 Q 49 22 41 21 Q 49 20 50 12 Z" fill="${accent}" />
      <text x="50" y="49" text-anchor="middle" fill="${ink}" font-family="${escapeXml(displayFamily)}" font-weight="600" font-size="22" letter-spacing="2">${safeInitials}</text>
    `;
  }

  // 'orbit'
  return `
    <path d="M 79 34 A 34 34 0 1 0 79 66" fill="none" stroke="${ink}" stroke-width="${(sw * 1.1).toFixed(2)}" stroke-linecap="round" />
    <path d="M 28 70 A 26 26 0 0 1 62 24" fill="none" stroke="${accent}" stroke-width="${(sw * 0.75).toFixed(2)}" stroke-linecap="round" opacity="0.85" />
    <text x="48" y="59" text-anchor="middle" fill="${ink}" font-family="${escapeXml(displayFamily)}" font-weight="600" font-size="28" letter-spacing="1">${safeInitials}</text>
    <path d="M 78 41 Q 79 49 87 50 Q 79 51 78 59 Q 77 51 69 50 Q 77 49 78 41 Z" fill="${accent}" />
  `;
}

interface EmblemPathsProps {
  archetype: EmblemArchetype;
  ink: string;
  accent: string;
  strokeWeight: number;
  initials: string;
  displayFamily: string;
}

function EmblemPaths({
  archetype,
  ink,
  accent,
  strokeWeight,
  initials,
  displayFamily,
}: EmblemPathsProps) {
  const sw = strokeWeight;
  if (archetype === 'arch') {
    return (
      <g>
        <path
          d="M 18 78 L 18 42 C 18 22.118 32.327 10 50 10 C 67.673 10 82 22.118 82 42 L 82 78"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 1.15}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 31 78 L 47 28 L 63 78"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 1.05}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 35 58 L 69 58"
          fill="none"
          stroke={accent}
          strokeWidth={sw}
          strokeLinecap="round"
        />
        <path
          d="M 47 28 L 73 78"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 0.85}
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M 50 16 Q 50.8 22.2 57 23 Q 50.8 23.8 50 30 Q 49.2 23.8 43 23 Q 49.2 22.2 50 16 Z"
          fill={accent}
        />
        <path
          d="M 12 84 L 88 84"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 0.7}
          strokeLinecap="round"
          opacity="0.35"
        />
      </g>
    );
  }

  if (archetype === 'octagon') {
    return (
      <g>
        <path
          d="M 50 8 L 88 26 L 88 74 L 50 92 L 12 74 L 12 26 Z"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 1.1}
          strokeLinejoin="round"
        />
        <path
          d="M 50 15 L 81 30 L 81 70 L 50 85 L 19 70 L 19 30 Z"
          fill="none"
          stroke={accent}
          strokeWidth={sw * 0.55}
          strokeLinejoin="round"
          opacity="0.65"
        />
        <text
          x="50"
          y="61"
          textAnchor="middle"
          fill={ink}
          style={{
            fontFamily: displayFamily,
            fontWeight: 600,
            fontSize: '34px',
            letterSpacing: '1.5px',
          }}
        >
          {initials}
        </text>
        <path
          d="M 50 18 Q 50.6 22.4 55 23 Q 50.6 23.6 50 28 Q 49.4 23.6 45 23 Q 49.4 22.4 50 18 Z"
          fill={accent}
        />
      </g>
    );
  }

  if (archetype === 'prism') {
    return (
      <g>
        <polygon
          points="50,10 88,50 50,90 12,50"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 1.15}
          strokeLinejoin="round"
        />
        <polygon
          points="50,22 76,50 50,78 24,50"
          fill="none"
          stroke={accent}
          strokeWidth={sw * 0.7}
          strokeLinejoin="round"
          opacity="0.8"
        />
        <path
          d="M 50 10 L 50 22 M 50 78 L 50 90 M 12 50 L 24 50 M 76 50 L 88 50"
          stroke={ink}
          strokeWidth={sw * 0.7}
          opacity="0.45"
        />
        <text
          x="50"
          y="58"
          textAnchor="middle"
          fill={ink}
          style={{
            fontFamily: displayFamily,
            fontWeight: 600,
            fontSize: '24px',
            letterSpacing: '1px',
          }}
        >
          {initials}
        </text>
      </g>
    );
  }

  if (archetype === 'crest') {
    return (
      <g>
        <path
          d="M 20 18 L 80 18 L 80 54 C 80 73 50 88 50 88 C 50 88 20 73 20 54 Z"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 1.15}
          strokeLinejoin="round"
        />
        <path
          d="M 27 25 L 73 25 L 73 53 C 73 67 50 79 50 79 C 50 79 27 67 27 53 Z"
          fill="none"
          stroke={accent}
          strokeWidth={sw * 0.6}
          opacity="0.7"
        />
        <text
          x="50"
          y="58"
          textAnchor="middle"
          fill={ink}
          style={{
            fontFamily: displayFamily,
            fontWeight: 600,
            fontSize: '28px',
            letterSpacing: '1.5px',
          }}
        >
          {initials}
        </text>
        <circle cx="50" cy="12" r="3" fill={accent} />
      </g>
    );
  }

  if (archetype === 'horizon') {
    return (
      <g>
        <circle
          cx="50"
          cy="48"
          r="28"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 1.1}
        />
        <path
          d="M 10 56 L 90 56"
          fill="none"
          stroke={accent}
          strokeWidth={sw * 1.05}
          strokeLinecap="round"
        />
        <path
          d="M 22 66 L 78 66"
          fill="none"
          stroke={ink}
          strokeWidth={sw * 0.7}
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 50 12 Q 51 20 59 21 Q 51 22 50 30 Q 49 22 41 21 Q 49 20 50 12 Z"
          fill={accent}
        />
        <text
          x="50"
          y="49"
          textAnchor="middle"
          fill={ink}
          style={{
            fontFamily: displayFamily,
            fontWeight: 600,
            fontSize: '22px',
            letterSpacing: '2px',
          }}
        >
          {initials}
        </text>
      </g>
    );
  }

  return (
    <g>
      <path
        d="M 79 34 A 34 34 0 1 0 79 66"
        fill="none"
        stroke={ink}
        strokeWidth={sw * 1.1}
        strokeLinecap="round"
      />
      <path
        d="M 28 70 A 26 26 0 0 1 62 24"
        fill="none"
        stroke={accent}
        strokeWidth={sw * 0.75}
        strokeLinecap="round"
        opacity="0.85"
      />
      <text
        x="48"
        y="59"
        textAnchor="middle"
        fill={ink}
        style={{
          fontFamily: displayFamily,
          fontWeight: 600,
          fontSize: '28px',
          letterSpacing: '1px',
        }}
      >
        {initials}
      </text>
      <path
        d="M 78 41 Q 79 49 87 50 Q 79 51 78 59 Q 77 51 69 50 Q 77 49 78 41 Z"
        fill={accent}
      />
    </g>
  );
}

export function computeWordmarkFontSize(name: string): number {
  const len = name.trim().length;
  if (len <= 10) return 46;
  if (len <= 14) return 40;
  if (len <= 18) return 34;
  return 29;
}

export const ArtNovaLogo: React.FC<ArtNovaLogoProps> = ({
  brandName = 'ArtéNova Shop',
  subtitle = 'MAISON DIGITALE',
  concept = 'arche-nova',
  archetype,
  concepts = DEFAULT_LOGO_CONCEPTS,
  layout = 'horizontal',
  surface = 'light',
  paletteId = 'obsidienne-or',
  palettes = DEFAULT_BRAND_PALETTES,
  fontPairId = 'cormorant-jakarta',
  customAccent,
  showSubtitle = true,
  letterSpacing = 1,
  strokeWeight = 2,
  className = '',
  svgRef,
}) => {
  const {ink, muted, accent} = resolvePaletteColors(
    paletteId,
    surface,
    customAccent,
    palettes
  );
  const fontPair = resolveFontPairing(fontPairId);
  const resolvedArchetype = getArchetypeForConcept(
    concept,
    concepts,
    archetype
  );
  const initials = extractBrandInitials(brandName);

  // Strip trailing "Shop" only for the big main wordmark if subtitle already contains SHOP, or show full name gracefully
  const displayTitle =
    brandName.trim().toLowerCase() === 'arténova shop'
      ? 'ArtéNova'
      : brandName.trim() || 'ArtéNova';

  const {lead, accentWord} = splitBrandDisplay(displayTitle);
  const fontSize = computeWordmarkFontSize(displayTitle);
  const subLabel =
    brandName.trim().toLowerCase() === 'arténova shop' &&
    subtitle === 'MAISON DIGITALE'
      ? 'SHOP · MAISON DIGITALE'
      : subtitle || 'STUDIO & IDENTITÉ';

  if (layout === 'mark') {
    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        role="img"
        aria-label={`Monogramme ${brandName}`}
        className={className}
      >
        <EmblemPaths
          archetype={resolvedArchetype}
          ink={ink}
          accent={accent}
          strokeWeight={strokeWeight * 1.35}
          initials={initials}
          displayFamily={fontPair.displayFamily}
        />
      </svg>
    );
  }

  if (layout === 'stacked') {
    const viewWidth = Math.max(340, displayTitle.length * 24 + 60);
    const centerX = viewWidth / 2;
    const viewHeight = showSubtitle ? 214 : 176;
    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        role="img"
        aria-label={`Logo ${brandName}`}
        className={className}
      >
        <g transform={`translate(${centerX - 45}, 10) scale(0.9)`}>
          <EmblemPaths
            archetype={resolvedArchetype}
            ink={ink}
            accent={accent}
            strokeWeight={strokeWeight * 1.25}
            initials={initials}
            displayFamily={fontPair.displayFamily}
          />
        </g>

        <text
          x={centerX}
          y="148"
          textAnchor="middle"
          fill={ink}
          style={{
            fontFamily: fontPair.displayFamily,
            fontWeight: 600,
            fontSize: `${fontSize}px`,
            letterSpacing: `${letterSpacing * 0.5}px`,
          }}
        >
          {lead}
          {accentWord && (
            <tspan
              fill={ink}
              fontStyle={fontPair.supportsItalic ? 'italic' : 'normal'}
              fontWeight="500"
            >
              {accentWord}
            </tspan>
          )}
        </text>

        {showSubtitle && (
          <g>
            <line
              x1={centerX - 110}
              y1="178"
              x2={centerX - 78}
              y2="178"
              stroke={accent}
              strokeWidth="1"
              opacity="0.75"
            />
            <text
              x={centerX}
              y="182"
              textAnchor="middle"
              fill={muted}
              style={{
                fontFamily: fontPair.bodyFamily,
                fontWeight: 600,
                fontSize: '10.5px',
                letterSpacing: `${3.8 + letterSpacing * 0.35}px`,
              }}
            >
              {subLabel.slice(0, 22)}
            </text>
            <line
              x1={centerX + 78}
              y1="178"
              x2={centerX + 110}
              y2="178"
              stroke={accent}
              strokeWidth="1"
              opacity="0.75"
            />
          </g>
        )}
      </svg>
    );
  }

  const horizWidth = Math.max(430, 150 + displayTitle.length * (fontSize * 0.62) + 40);

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${horizWidth} 108`}
      role="img"
      aria-label={`Logo ${brandName}`}
      className={className}
    >
      <g transform="translate(10, 9) scale(0.9)">
        <EmblemPaths
          archetype={resolvedArchetype}
          ink={ink}
          accent={accent}
          strokeWeight={strokeWeight * 1.25}
          initials={initials}
          displayFamily={fontPair.displayFamily}
        />
      </g>

      <line
        x1="114"
        y1="26"
        x2="114"
        y2="82"
        stroke={accent}
        strokeWidth="1"
        opacity="0.55"
      />

      <text
        x="134"
        y={showSubtitle ? '58' : '66'}
        fill={ink}
        style={{
          fontFamily: fontPair.displayFamily,
          fontWeight: 600,
          fontSize: `${fontSize}px`,
          letterSpacing: `${letterSpacing * 0.5}px`,
        }}
      >
        {lead}
        {accentWord && (
          <tspan
            fontStyle={fontPair.supportsItalic ? 'italic' : 'normal'}
            fontWeight="500"
          >
            {accentWord}
          </tspan>
        )}
      </text>

      {showSubtitle && (
        <text
          x="136"
          y="82"
          fill={muted}
          style={{
            fontFamily: fontPair.bodyFamily,
            fontWeight: 600,
            fontSize: '10.5px',
            letterSpacing: `${4.5 + letterSpacing * 0.35}px`,
          }}
        >
          {subLabel}
        </text>
      )}
    </svg>
  );
};
