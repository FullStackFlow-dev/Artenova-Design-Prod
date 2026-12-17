import express, {type Express, type NextFunction, type Request, type Response} from 'express';
import net from 'node:net';
import {GoogleGenAI} from '@google/genai';

export type BrandGenerationMode = 'brand' | 'url' | 'image' | 'prompt';

export interface GenerateBrandBody {
  mode?: BrandGenerationMode;
  brandName?: string;
  sector?: string;
  slogan?: string;
  style?: string;
  url?: string;
  prompt?: string;
  imageBase64?: string;
  mimeType?: string;
  extractedColors?: string[];
}

const VALID_MODES = new Set<string>(['brand', 'url', 'image', 'prompt']);
const ALLOWED_IMAGE_MIMES = new Set<string>([
  'image/png',
  'image/jpeg',
  'image/webp',
]);
const MAX_IMAGE_BYTES = Math.floor(2.5 * 1024 * 1024); // 2,5 Mo décodés (~3,33 Mo base64, sous le plafond 4,5 Mo Vercel)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const requestLogByIp = new Map<string, number[]>();

const BRAND_JSON_SCHEMA = {
  type: 'object',
  properties: {
    brandName: {
      type: 'string',
      description: 'Le nom officiel de la marque (court, mémorable, élégant).',
    },
    subtitle: {
      type: 'string',
      description:
        'Un sous-titre ou descripteur court de 2 à 4 mots en majuscules ou petites capitales (ex: MAISON DIGITALE, ATELIER DESIGN).',
    },
    tagline: {
      type: 'string',
      description: 'Slogan éditorial élégant en français (6 à 12 mots).',
    },
    sector: {
      type: 'string',
      description: 'Secteur ou positionnement de la marque.',
    },
    websiteUrl: {
      type: 'string',
      description: 'URL de démonstration réaliste ou URL source.',
    },
    styleKey: {
      type: 'string',
      description:
        'Un des styles suivants: minimaliste, luxe, tech, editorial, organique.',
    },
    fontPairId: {
      type: 'string',
      description:
        'Une des paires suivantes: cormorant-jakarta, playfair-dm, outfit-jakarta, fraunces-manrope, bodoni-dm.',
    },
    palette: {
      type: 'object',
      properties: {
        name: {type: 'string'},
        subtitle: {type: 'string'},
        lightBg: {type: 'string', description: 'Hex clair très doux, ex #F8F7F4'},
        lightInk: {type: 'string', description: 'Hex encre sombre contrastée, ex #141413'},
        lightMuted: {type: 'string', description: 'Hex texte secondaire clair, ex #6E6B65'},
        darkBg: {type: 'string', description: 'Hex fond sombre riche, ex #121214'},
        darkInk: {type: 'string', description: 'Hex texte clair sur fond sombre, ex #F6F4EF'},
        darkMuted: {type: 'string', description: 'Hex texte secondaire sombre, ex #A19D94'},
        accent: {type: 'string', description: 'Hex couleur signature accentuée, ex #C29B57'},
      },
      required: [
        'name',
        'subtitle',
        'lightBg',
        'lightInk',
        'lightMuted',
        'darkBg',
        'darkInk',
        'darkMuted',
        'accent',
      ],
    },
    concepts: {
      type: 'array',
      description: 'Exactement 3 concepts de logos adaptés à la marque.',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Un des identifiants: arche-nova, monogramme-an, atelier-epure.',
          },
          name: {
            type: 'string',
            description: 'Nom créatif du concept adapté à la marque.',
          },
          tagline: {
            type: 'string',
            description: 'Sous-titre court de direction artistique (3-5 mots).',
          },
          description: {
            type: 'string',
            description: 'Justification design de 1 à 2 phrases en français.',
          },
          archetype: {
            type: 'string',
            description:
              'Motif géométrique parmi: arch, octagon, orbit, prism, crest, horizon.',
          },
        },
        required: ['id', 'name', 'tagline', 'description', 'archetype'],
      },
    },
    brandStory: {
      type: 'string',
      description:
        'Synthèse stratégique de l’identité visuelle générée (2 phrases en français).',
    },
  },
  required: [
    'brandName',
    'subtitle',
    'tagline',
    'sector',
    'websiteUrl',
    'styleKey',
    'fontPairId',
    'palette',
    'concepts',
    'brandStory',
  ],
};

function sanitizeHex(hex: unknown, fallback: string): string {
  if (typeof hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(hex.trim())) {
    return hex.trim().toUpperCase();
  }
  return fallback;
}

function sanitizeTextField(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function sanitizeExtractedColors(colors: unknown): string[] {
  if (!Array.isArray(colors)) return [];
  return colors
    .filter((c): c is string => typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c.trim()))
    .map((c) => c.trim().toUpperCase())
    .slice(0, 8);
}

function isPrivateOrBlockedIp(rawHost: string): boolean {
  const host = rawHost.replace(/^\[|\]$/g, '').toLowerCase();
  const ipVersion = net.isIP(host);
  if (ipVersion === 0) return false;

  if (ipVersion === 4) {
    const parts = host.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // Link-local / Cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  // IPv6 checks
  if (host === '::1' || host === '::' || host.startsWith('fe80:') || host.startsWith('fc') || host.startsWith('fd')) {
    return true;
  }
  if (host.startsWith('::ffff:')) {
    const mappedV4 = host.slice('::ffff:'.length);
    return isPrivateOrBlockedIp(mappedV4);
  }
  return false;
}

export function validateExternalUrl(rawUrl: unknown): {ok: true; url: string} | {ok: false; error: string} {
  const trimmed = sanitizeTextField(rawUrl, 500);
  if (!trimmed) {
    return {ok: false, error: 'Veuillez fournir une URL valide.'};
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {ok: false, error: "Format d'URL invalide. Utilisez une adresse complète commençant par https:// ou http://."};
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {ok: false, error: 'Seuls les protocoles http:// et https:// sont autorisés.'};
  }

  if (parsed.username || parsed.password) {
    return {ok: false, error: "L'URL ne doit pas contenir d'identifiants intégrés."};
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    return {ok: false, error: 'Seuls les ports web standards (80/443) sont autorisés.'};
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.arpa') ||
    isPrivateOrBlockedIp(hostname)
  ) {
    return {ok: false, error: 'Les adresses locales, privées ou internes ne sont pas autorisées.'};
  }

  if (!hostname.includes('.')) {
    return {ok: false, error: 'Veuillez saisir un nom de domaine public complet (ex: https://exemple.com).'};
  }

  return {ok: true, url: parsed.toString()};
}

export function validateImageInput(
  rawBase64: unknown,
  rawMimeType: unknown
): {ok: true; base64: string; mimeType: string} | {ok: false; status: number; error: string} {
  if (typeof rawBase64 !== 'string' || typeof rawMimeType !== 'string') {
    return {
      ok: false,
      status: 400,
      error: "Veuillez importer une image d'inspiration ou un croquis.",
    };
  }

  const mimeType = rawMimeType.trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
    return {
      ok: false,
      status: 400,
      error: 'Format d’image non pris en charge. Utilisez PNG, JPEG ou WebP.',
    };
  }

  const cleanedBase64 = rawBase64
    .trim()
    .replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '')
    .replace(/\s+/g, '');

  if (!cleanedBase64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleanedBase64)) {
    return {
      ok: false,
      status: 400,
      error: 'Données image invalides ou corrompues.',
    };
  }

  const estimatedBytes = Math.floor((cleanedBase64.length * 3) / 4);
  if (estimatedBytes > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      status: 413,
      error: "L'image dépasse la limite maximale de 2,5 Mo. Veuillez importer un fichier plus léger.",
    };
  }

  return {ok: true, base64: cleanedBase64, mimeType};
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]) as Record<string, unknown>;
    }
    throw new Error('Réponse JSON invalide reçue du modèle.');
  }
}

function isTransientUpstreamError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return (
    /\b(503|502|504|429)\b/.test(msg) ||
    /high demand|unavailable|overloaded|temporarily|timeout|econnreset/i.test(msg)
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runInteractionWithRetry(
  ai: GoogleGenAI,
  request: {
    input: Parameters<GoogleGenAI['interactions']['create']>[0]['input'];
    system_instruction: string;
    response_format?: Parameters<
      GoogleGenAI['interactions']['create']
    >[0]['response_format'];
    tools?: Parameters<GoogleGenAI['interactions']['create']>[0]['tools'];
  }
) {
  const attempts: Array<{
    model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
    delayMs: number;
    useThinkingLow: boolean;
  }> = [
    {model: 'gemini-4-hydrogen', delayMs: 0, useThinkingLow: true},
    {model: 'gemini-4-hydrogen', delayMs: 700, useThinkingLow: true},
    {model: 'gemini-3.5-flash-lite', delayMs: 1200, useThinkingLow: false},
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }
    try {
      return await ai.interactions.create({
        model: attempt.model,
        input: request.input,
        system_instruction: request.system_instruction,
        ...(request.response_format
          ? {response_format: request.response_format}
          : {}),
        ...(request.tools ? {tools: request.tools} : {}),
        ...(attempt.useThinkingLow
          ? {generation_config: {thinking_level: 'low'}}
          : {}),
        store: false,
      });
    } catch (err) {
      lastError = err;
      if (!isTransientUpstreamError(err)) {
        throw err;
      }
      console.warn(
        `Tentative ${attempt.model} échouée (erreur transitoire), nouvelle tentative...`
      );
    }
  }

  throw lastError;
}

function checkRateLimit(req: Request): boolean {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (requestLogByIp.get(ip) || []).filter((ts) => ts > windowStart);

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestLogByIp.set(ip, timestamps);
    return false;
  }

  timestamps.push(now);
  requestLogByIp.set(ip, timestamps);

  // Évite une croissance non bornée en mémoire sur les instances persistantes
  if (requestLogByIp.size > 500) {
    for (const [key, list] of requestLogByIp.entries()) {
      if (list.every((ts) => ts <= windowStart)) {
        requestLogByIp.delete(key);
      }
    }
  }

  return true;
}

export function registerBrandApiRoutes(app: Express): void {
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use('/api', express.json({limit: '4mb'}));

  app.use('/api', (err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === 'object') {
      const e = err as {type?: string; status?: number};
      if (e.type === 'entity.too.large' || e.status === 413) {
        res.status(413).json({
          error: 'La requête dépasse la taille maximale autorisée (4 Mo).',
        });
        return;
      }
      if (e.type === 'entity.parse.failed' || err instanceof SyntaxError) {
        res.status(400).json({error: 'Corps de requête JSON invalide.'});
        return;
      }
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'artenova-design-prod',
    });
  });

  app.post('/api/generate-brand', async (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({
        error: 'Trop de requêtes envoyées en peu de temps. Veuillez patienter quelques instants.',
      });
      return;
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({error: 'Format de requête invalide.'});
      return;
    }

    const body = req.body as GenerateBrandBody;
    const rawMode = body.mode === undefined ? 'brand' : body.mode;
    if (typeof rawMode !== 'string' || !VALID_MODES.has(rawMode)) {
      res.status(400).json({
        error: 'Mode de génération invalide. Valeurs acceptées : brand, url, image, prompt.',
      });
      return;
    }
    const mode = rawMode as BrandGenerationMode;

    // Validation des entrées selon le mode AVANT l'appel externe
    let validatedUrl = '';
    let validatedImage: {base64: string; mimeType: string} | null = null;
    const cleanBrandName = sanitizeTextField(body.brandName, 100);
    const cleanSector = sanitizeTextField(body.sector, 120);
    const cleanSlogan = sanitizeTextField(body.slogan, 80);
    const cleanStyle = sanitizeTextField(body.style, 40);
    const cleanPrompt = sanitizeTextField(body.prompt, 1500);
    const cleanColors = sanitizeExtractedColors(body.extractedColors);

    if (mode === 'url') {
      const urlCheck = validateExternalUrl(body.url);
      if (!urlCheck.ok) {
        res.status(400).json({error: urlCheck.error});
        return;
      }
      validatedUrl = urlCheck.url;
    } else if (mode === 'image') {
      const imgCheck = validateImageInput(body.imageBase64, body.mimeType);
      if (!imgCheck.ok) {
        res.status(imgCheck.status).json({error: imgCheck.error});
        return;
      }
      validatedImage = {base64: imgCheck.base64, mimeType: imgCheck.mimeType};
    } else if (mode === 'prompt') {
      if (!cleanPrompt) {
        res.status(400).json({
          error: 'Veuillez décrire la vision de votre marque.',
        });
        return;
      }
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Clé GEMINI_API_KEY manquante côté serveur. Configurez-la dans les variables d’environnement pour activer la génération IA.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
    });

    const systemInstruction = `Tu es le directeur de création principal d'ArtéNova Design Prod, un studio parisien et international d'identité visuelle, de typographie et de design architectural haut de gamme.
Réponds toujours en français soigné, concis et sans jargon technique superflu.
Génère des palettes chromatiques à fort contraste WCAG AA (lightBg très clair avec lightInk très sombre ; darkBg profond avec darkInk très clair ; et un accent harmonieux).
Pour concepts, fournis exactement 3 éléments correspondant aux id "arche-nova", "monogramme-an", et "atelier-epure", chacun avec un nom créatif, une tagline, une description adaptée à la marque cible, et un archetype choisi parmi: arch, octagon, orbit, prism, crest, horizon.
Pour fontPairId, choisis la paire la plus pertinente parmi:
- "cormorant-jakarta" (Luxe & Éditorial raffiné)
- "playfair-dm" (Haute Couture & Mode contemporaine)
- "outfit-jakarta" (Tech, Architecture & Minimalisme géométrique)
- "fraunces-manrope" (Organique, Artisanat & Gastronomie)
- "bodoni-dm" (Galerie d'art & Édition minimaliste)`;

    try {
      let rawText = '';

      if (mode === 'url') {
        const urlPrompt = `Analyse le site web suivant : ${validatedUrl}
${cleanBrandName ? `Nom souhaité : ${cleanBrandName}` : ''}
${cleanPrompt ? `Notes de rebranding : ${cleanPrompt}` : ''}

Propose un rebranding complet et élégant adapté à l'activité de ce site.
Réponds UNIQUEMENT par un objet JSON valide respectant exactement ces clés :
brandName, subtitle, tagline, sector, websiteUrl, styleKey (minimaliste|luxe|tech|editorial|organique), fontPairId (cormorant-jakarta|playfair-dm|outfit-jakarta|fraunces-manrope|bodoni-dm), palette { name, subtitle, lightBg, lightInk, lightMuted, darkBg, darkInk, darkMuted, accent }, concepts [3 objets { id: "arche-nova"|"monogramme-an"|"atelier-epure", name, tagline, description, archetype: "arch"|"octagon"|"orbit"|"prism"|"crest"|"horizon" }], brandStory.`;

        const interaction = await runInteractionWithRetry(ai, {
          input: urlPrompt,
          system_instruction: systemInstruction,
          tools: [{type: 'url_context'}],
        });
        rawText = interaction.output_text || '';
      } else if (mode === 'image' && validatedImage) {
        const imagePrompt = `Analyse visuellement cette image d'inspiration (croquis, moodboard ou ancien logo) pour créer une identité visuelle complète.
${cleanBrandName ? `Nom de marque indiqué : ${cleanBrandName}` : 'Propose un nom de marque adapté si aucun nom précis n’est fourni.'}
${cleanColors.length ? `Couleurs dominantes détectées dans l'image : ${cleanColors.join(', ')}. Utilise ces teintes comme base harmonieuse pour la palette.` : ''}
${cleanPrompt ? `Précisions : ${cleanPrompt}` : ''}
Décris l'inspiration géométrique captée dans l'image et traduis-la dans les 3 concepts vectoriels.`;

        const interaction = await runInteractionWithRetry(ai, {
          input: [
            {
              type: 'image',
              mime_type: validatedImage.mimeType,
              data: validatedImage.base64,
            },
            {
              type: 'text',
              text: imagePrompt,
            },
          ],
          system_instruction: systemInstruction,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: BRAND_JSON_SCHEMA,
          },
        });
        rawText = interaction.output_text || '';
      } else if (mode === 'prompt') {
        const interaction = await runInteractionWithRetry(ai, {
          input: `Crée une identité visuelle complète à partir de cette vision créative :\n"${cleanPrompt}"`,
          system_instruction: systemInstruction,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: BRAND_JSON_SCHEMA,
          },
        });
        rawText = interaction.output_text || '';
      } else {
        const brandName = cleanBrandName || 'ArtéNova Shop';
        const sector = cleanSector || 'E-Commerce & Mode Contemporaine';
        const style = cleanStyle || 'Luxe';

        const interaction = await runInteractionWithRetry(ai, {
          input: `Crée une identité visuelle complète pour la marque :
- Nom : ${brandName}
- Secteur : ${sector}
- Style directeur : ${style}
${cleanSlogan ? `- Slogan / Sous-titre souhaité : ${cleanSlogan}` : ''}
Adapte le choix typographique, la palette de couleurs et les 3 propositions de logo vectoriel à ce positionnement exact.`,
          system_instruction: systemInstruction,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: BRAND_JSON_SCHEMA,
          },
        });
        rawText = interaction.output_text || '';
      }

      const parsed = extractJsonObject(rawText);
      const pal = (parsed.palette as Record<string, unknown>) || {};
      const conceptsRaw = Array.isArray(parsed.concepts) ? parsed.concepts : [];

      const fixedIds = ['arche-nova', 'monogramme-an', 'atelier-epure'] as const;
      const defaultArchetypes = ['arch', 'octagon', 'orbit'] as const;

      const normalizedConcepts = fixedIds.map((id, idx) => {
        const c = (conceptsRaw[idx] as Record<string, unknown>) || {};
        return {
          id,
          code: `0${idx + 1}`,
          name:
            typeof c.name === 'string' && c.name.trim()
              ? c.name.trim()
              : idx === 0
                ? 'Emblème Architectural'
                : idx === 1
                  ? 'Monogramme Géométrique'
                  : 'Signature Épurée',
          tagline:
            typeof c.tagline === 'string' && c.tagline.trim()
              ? c.tagline.trim()
              : 'Direction sur mesure',
          description:
            typeof c.description === 'string' && c.description.trim()
              ? c.description.trim()
              : 'Proposition vectorielle conçue pour la lisibilité numérique et l’impression fine.',
          archetype:
            typeof c.archetype === 'string' &&
            ['arch', 'octagon', 'orbit', 'prism', 'crest', 'horizon'].includes(
              c.archetype
            )
              ? c.archetype
              : defaultArchetypes[idx],
        };
      });

      const validFontPairs = [
        'cormorant-jakarta',
        'playfair-dm',
        'outfit-jakarta',
        'fraunces-manrope',
        'bodoni-dm',
      ];

      const result = {
        brandName:
          typeof parsed.brandName === 'string' && parsed.brandName.trim()
            ? parsed.brandName.trim()
            : cleanBrandName || 'ArtéNova',
        subtitle:
          typeof parsed.subtitle === 'string' && parsed.subtitle.trim()
            ? parsed.subtitle.trim().toUpperCase()
            : 'DESIGN STUDIO',
        tagline:
          typeof parsed.tagline === 'string' && parsed.tagline.trim()
            ? parsed.tagline.trim()
            : 'Identité architecturale & présence digitale contemporaine.',
        sector:
          typeof parsed.sector === 'string' && parsed.sector.trim()
            ? parsed.sector.trim()
            : cleanSector || 'Design & E-Commerce',
        websiteUrl:
          typeof parsed.websiteUrl === 'string' && parsed.websiteUrl.trim()
            ? parsed.websiteUrl.trim()
            : validatedUrl || 'https://artenova-shop-ecommerce.vercel.app/',
        styleKey:
          typeof parsed.styleKey === 'string' ? parsed.styleKey.toLowerCase() : 'luxe',
        fontPairId:
          typeof parsed.fontPairId === 'string' &&
          validFontPairs.includes(parsed.fontPairId)
            ? parsed.fontPairId
            : 'cormorant-jakarta',
        palette: {
          id: 'generated-custom',
          name:
            typeof pal.name === 'string' && pal.name.trim()
              ? pal.name.trim()
              : 'Palette Sur Mesure',
          subtitle:
            typeof pal.subtitle === 'string' && pal.subtitle.trim()
              ? pal.subtitle.trim()
              : 'Harmonie générée par le studio',
          lightBg: sanitizeHex(pal.lightBg, '#F6F4EF'),
          lightInk: sanitizeHex(pal.lightInk, '#141413'),
          lightMuted: sanitizeHex(pal.lightMuted, '#6E6B65'),
          darkBg: sanitizeHex(pal.darkBg, '#121214'),
          darkInk: sanitizeHex(pal.darkInk, '#F6F4EF'),
          darkMuted: sanitizeHex(pal.darkMuted, '#A19D94'),
          accent: sanitizeHex(pal.accent, '#C29B57'),
        },
        concepts: normalizedConcepts,
        brandStory:
          typeof parsed.brandStory === 'string' && parsed.brandStory.trim()
            ? parsed.brandStory.trim()
            : 'Une identité construite autour de proportions géométriques rigoureuses et d’un contraste éditorial affirmé.',
      };

      res.json(result);
    } catch (error) {
      const errMsg =
        error instanceof Error ? error.message : 'Erreur inattendue lors de la génération.';
      console.error('Gemini /api/generate-brand error:', errMsg);

      if (isTransientUpstreamError(error)) {
        res.status(503).json({
          error:
            "Le service d'IA connaît un pic de charge temporaire malgré plusieurs tentatives. Veuillez réessayer dans quelques secondes.",
        });
        return;
      }

      if (/API_KEY_INVALID|PERMISSION_DENIED|403/i.test(errMsg)) {
        res.status(403).json({
          error:
            'Clé API Gemini invalide ou non autorisée. Vérifiez votre clé dans les variables d’environnement.',
        });
        return;
      }

      if (/\b400\b|INVALID_ARGUMENT|Unable to process input image/i.test(errMsg)) {
        res.status(400).json({
          error:
            "Les données transmises (image ou paramètres) n'ont pas pu être interprétées par le modèle.",
        });
        return;
      }

      res.status(502).json({
        error:
          "Impossible de finaliser la génération IA pour le moment. Veuillez vérifier votre saisie et réessayer.",
      });
    }
  });

  app.all('/api/generate-brand', (_req, res) => {
    res.setHeader('Allow', 'POST');
    res.status(405).json({error: 'Méthode non autorisée. Utilisez POST.'});
  });
}

export function createApiApp(): Express {
  const app = express();
  registerBrandApiRoutes(app);

  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'Endpoint API introuvable.'});
  });

  return app;
}
