export type LogoConceptId = 'arche-nova' | 'monogramme-an' | 'atelier-epure';

export type EmblemArchetype =
  | 'arch'
  | 'octagon'
  | 'orbit'
  | 'prism'
  | 'crest'
  | 'horizon';

export type LogoLayout = 'horizontal' | 'stacked' | 'mark';

export type SurfaceTone = 'light' | 'dark';

export type FontPairId =
  | 'cormorant-jakarta'
  | 'playfair-dm'
  | 'outfit-jakarta'
  | 'fraunces-manrope'
  | 'bodoni-dm';

export interface FontPairing {
  id: FontPairId;
  name: string;
  vibe: string;
  displayFamily: string;
  displayLabel: string;
  bodyFamily: string;
  bodyLabel: string;
  supportsItalic: boolean;
}

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'cormorant-jakarta',
    name: 'Cormorant + Jakarta',
    vibe: 'Luxe & Éditorial',
    displayFamily: '"Cormorant Garamond", Georgia, serif',
    displayLabel: 'Cormorant Garamond',
    bodyFamily: '"Plus Jakarta Sans", sans-serif',
    bodyLabel: 'Plus Jakarta Sans',
    supportsItalic: true,
  },
  {
    id: 'playfair-dm',
    name: 'Playfair + DM Sans',
    vibe: 'Haute Couture',
    displayFamily: '"Playfair Display", Georgia, serif',
    displayLabel: 'Playfair Display',
    bodyFamily: '"DM Sans", sans-serif',
    bodyLabel: 'DM Sans',
    supportsItalic: true,
  },
  {
    id: 'outfit-jakarta',
    name: 'Outfit + Jakarta',
    vibe: 'Tech & Architecture',
    displayFamily: '"Outfit", sans-serif',
    displayLabel: 'Outfit',
    bodyFamily: '"Plus Jakarta Sans", sans-serif',
    bodyLabel: 'Plus Jakarta Sans',
    supportsItalic: false,
  },
  {
    id: 'fraunces-manrope',
    name: 'Fraunces + Manrope',
    vibe: 'Organique & Savoir-faire',
    displayFamily: '"Fraunces", Georgia, serif',
    displayLabel: 'Fraunces',
    bodyFamily: '"Manrope", sans-serif',
    bodyLabel: 'Manrope',
    supportsItalic: true,
  },
  {
    id: 'bodoni-dm',
    name: 'Bodoni Moda + DM Sans',
    vibe: 'Galerie & Minimalisme',
    displayFamily: '"Bodoni Moda", Georgia, serif',
    displayLabel: 'Bodoni Moda',
    bodyFamily: '"DM Sans", sans-serif',
    bodyLabel: 'DM Sans',
    supportsItalic: true,
  },
];

export interface BrandPalette {
  id: string;
  name: string;
  subtitle: string;
  lightBg: string;
  lightInk: string;
  lightMuted: string;
  darkBg: string;
  darkInk: string;
  darkMuted: string;
  accent: string;
}

export interface LogoConceptMeta {
  id: LogoConceptId;
  code: string;
  name: string;
  tagline: string;
  description: string;
  archetype: EmblemArchetype;
}

export interface BrandIdentity {
  brandName: string;
  subtitle: string;
  tagline: string;
  sector: string;
  websiteUrl: string;
  styleKey: string;
  brandStory: string;
}

export interface LogoConfig {
  concept: LogoConceptId;
  layout: LogoLayout;
  surface: SurfaceTone;
  paletteId: string;
  fontPairId: FontPairId;
  customAccent?: string;
  showGrid: boolean;
  showSubtitle: boolean;
  letterSpacing: number;
  strokeWeight: number;
}

export const DEFAULT_BRAND_PALETTES: BrandPalette[] = [
  {
    id: 'obsidienne-or',
    name: 'Obsidienne & Or Champagne',
    subtitle: 'Signature luxe contemporain',
    lightBg: '#F6F4EF',
    lightInk: '#141413',
    lightMuted: '#6E6B65',
    darkBg: '#121214',
    darkInk: '#F6F4EF',
    darkMuted: '#A19D94',
    accent: '#C29B57',
  },
  {
    id: 'albatre-encre',
    name: 'Albâtre & Encre Pure',
    subtitle: 'Minimalisme éditorial monochrome',
    lightBg: '#FFFFFF',
    lightInk: '#111111',
    lightMuted: '#6B7280',
    darkBg: '#0C0C0D',
    darkInk: '#FAFAFA',
    darkMuted: '#9CA3AF',
    accent: '#71717A',
  },
  {
    id: 'sauge-laiton',
    name: 'Émeraude Sombre & Laiton',
    subtitle: 'Élégance architecturale & organique',
    lightBg: '#F4F5F2',
    lightInk: '#13201B',
    lightMuted: '#586962',
    darkBg: '#111D18',
    darkInk: '#F2F0EA',
    darkMuted: '#98A8A0',
    accent: '#C99E52',
  },
  {
    id: 'nuit-argent',
    name: 'Bleu Nuit & Argent Froid',
    subtitle: 'Précision urbaine haute couture',
    lightBg: '#F6F7FA',
    lightInk: '#0F172A',
    lightMuted: '#64748B',
    darkBg: '#0D1321',
    darkInk: '#F8FAFC',
    darkMuted: '#94A3B8',
    accent: '#8B9BB4',
  },
];

export const DEFAULT_LOGO_CONCEPTS: LogoConceptMeta[] = [
  {
    id: 'arche-nova',
    code: '01',
    name: 'Arche & Étoile Nova',
    tagline: 'Signature architecturale principale',
    description:
      "Une arche sculptée portant l'initiale de la marque, couronnée d'une étoile Nova à quatre branches symbolisant l'éclat contemporain.",
    archetype: 'arch',
  },
  {
    id: 'monogramme-an',
    code: '02',
    name: 'Monogramme Géométrique',
    tagline: 'Sceau octogonal haute couture',
    description:
      'Une ligature orthogonale inscrite dans un losange chanfreiné, pensée pour briller en icône de navigateur, étiquette tissée et sceau de coffret.',
    archetype: 'octagon',
  },
  {
    id: 'atelier-epure',
    code: '03',
    name: 'Signature Épurée',
    tagline: 'Ligne fine & orbite céleste',
    description:
      'Un emblème minimaliste associant une courbe elliptique ouverte et une étoile polaire de précision, équilibré avec une typographie éditoriale raffinée.',
    archetype: 'orbit',
  },
];

export const DEFAULT_IDENTITY: BrandIdentity = {
  brandName: 'ArtéNova Shop',
  subtitle: 'MAISON DIGITALE',
  tagline: 'Silhouettes architecturales & pièces d’atelier contemporaines.',
  sector: 'E-Commerce & Mode Contemporaine',
  websiteUrl: 'https://artenova-shop-ecommerce.vercel.app/',
  styleKey: 'luxe',
  brandStory:
    'Une identité construite autour de proportions géométriques rigoureuses, mariant l’élégance d’un serif éditorial à la clarté d’un tracé architectural.',
};

export interface GeneratedBrandPayload {
  brandName: string;
  subtitle: string;
  tagline: string;
  sector: string;
  websiteUrl: string;
  styleKey: string;
  fontPairId: FontPairId;
  palette: BrandPalette;
  concepts: LogoConceptMeta[];
  brandStory: string;
}
