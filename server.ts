import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface GenerateBrandBody {
  mode: 'brand' | 'url' | 'image' | 'prompt';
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

async function createServer() {
  const app = express();
  app.use(express.json({limit: '12mb'}));

  app.post('/api/generate-brand', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'Clé GEMINI_API_KEY manquante côté serveur. Configurez-la dans Settings > Secrets pour activer la génération IA.',
      });
      return;
    }

    const body = (req.body || {}) as GenerateBrandBody;
    const mode = body.mode || 'brand';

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
        const targetUrl = (body.url || '').trim();
        if (!targetUrl) {
          res.status(400).json({error: 'Veuillez fournir une URL valide.'});
          return;
        }
        const urlPrompt = `Analyse le site web suivant : ${targetUrl}
${body.brandName ? `Nom souhaité : ${body.brandName}` : ''}
${body.prompt ? `Notes de rebranding : ${body.prompt}` : ''}

Propose un rebranding complet et élégant adapté à l'activité de ce site.
Réponds UNIQUEMENT par un objet JSON valide respectant exactement ces clés :
brandName, subtitle, tagline, sector, websiteUrl, styleKey (minimaliste|luxe|tech|editorial|organique), fontPairId (cormorant-jakarta|playfair-dm|outfit-jakarta|fraunces-manrope|bodoni-dm), palette { name, subtitle, lightBg, lightInk, lightMuted, darkBg, darkInk, darkMuted, accent }, concepts [3 objets { id: "arche-nova"|"monogramme-an"|"atelier-epure", name, tagline, description, archetype: "arch"|"octagon"|"orbit"|"prism"|"crest"|"horizon" }], brandStory.`;

        const interaction = await runInteractionWithRetry(ai, {
          input: urlPrompt,
          system_instruction: systemInstruction,
          tools: [{type: 'url_context'}],
        });
        rawText = interaction.output_text || '';
      } else if (mode === 'image') {
        if (!body.imageBase64 || !body.mimeType) {
          res.status(400).json({
            error: "Veuillez importer une image d'inspiration ou un croquis.",
          });
          return;
        }
        const imagePrompt = `Analyse visuellement cette image d'inspiration (croquis, moodboard ou ancien logo) pour créer une identité visuelle complète.
${body.brandName ? `Nom de marque indiqué : ${body.brandName}` : 'Propose un nom de marque adapté si aucun nom précis n’est fourni.'}
${body.extractedColors?.length ? `Couleurs dominantes détectées dans l'image : ${body.extractedColors.join(', ')}. Utilise ces teintes comme base harmonieuse pour la palette.` : ''}
${body.prompt ? `Précisions : ${body.prompt}` : ''}
Décris l'inspiration géométrique captée dans l'image et traduis-la dans les 3 concepts vectoriels.`;

        const interaction = await runInteractionWithRetry(ai, {
          input: [
            {
              type: 'image',
              mime_type: body.mimeType,
              data: body.imageBase64,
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
        const freePrompt = (body.prompt || '').trim();
        if (!freePrompt) {
          res.status(400).json({
            error: 'Veuillez décrire la vision de votre marque.',
          });
          return;
        }
        const interaction = await runInteractionWithRetry(ai, {
          input: `Crée une identité visuelle complète à partir de cette vision créative :\n"${freePrompt}"`,
          system_instruction: systemInstruction,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: BRAND_JSON_SCHEMA,
          },
        });
        rawText = interaction.output_text || '';
      } else {
        // mode === 'brand'
        const brandName = (body.brandName || '').trim() || 'ArtéNova Shop';
        const sector = (body.sector || '').trim() || 'E-Commerce & Mode Contemporaine';
        const style = (body.style || '').trim() || 'Luxe';
        const slogan = (body.slogan || '').trim();

        const interaction = await runInteractionWithRetry(ai, {
          input: `Crée une identité visuelle complète pour la marque :
- Nom : ${brandName}
- Secteur : ${sector}
- Style directeur : ${style}
${slogan ? `- Slogan / Sous-titre souhaité : ${slogan}` : ''}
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
            : body.brandName?.trim() || 'ArtéNova',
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
            : body.sector?.trim() || 'Design & E-Commerce',
        websiteUrl:
          typeof parsed.websiteUrl === 'string' && parsed.websiteUrl.trim()
            ? parsed.websiteUrl.trim()
            : body.url?.trim() || 'https://artenova-shop-ecommerce.vercel.app/',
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
            'Clé API Gemini invalide ou non autorisée. Vérifiez votre clé dans Settings > Secrets.',
        });
        return;
      }

      res.status(502).json({
        error: `Impossible de finaliser la génération IA : ${errMsg}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build introuvable.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ArtéNova Design Prod actif sur http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Échec du démarrage du serveur:', err);
  process.exit(1);
});
