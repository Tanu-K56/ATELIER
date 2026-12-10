import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const VALID_GARMENTS = [
  'anarkali',
  'evening-gown',
  'cape-fusion',
  'saree-gown',
  'cocktail-midi',
  'kurti-set',
] as const;

const VALID_FABRICS = [
  'mulberry-silk',
  'silk-georgette',
  'silk-velvet',
  'chanderi-organza',
  'banarasi-brocade',
  'belgian-linen',
] as const;

const VALID_NECKLINES = ['sweetheart', 'v-neck', 'boat-neck', 'mandarin', 'halter', 'cowl'] as const;
const VALID_SLEEVES = ['sleeveless', 'cap', 'elbow', 'full-fitted', 'bell-flare', 'cape-drape'] as const;
const VALID_LENGTHS = ['mini', 'midi', 'ankle', 'floor', 'train'] as const;
const VALID_EMBROIDERIES = [
  'none',
  'tonal-piping',
  'floral-resham',
  'zardozi-gold',
  'geometric-sequin',
] as const;

interface StudioRequestBody {
  title?: string;
  prompt?: string;
  garmentType?: string;
  fabricId?: string;
  primaryColorName?: string;
  primaryColorHex?: string;
  neckline?: string;
  sleeve?: string;
  length?: string;
  embroidery?: string;
  referenceImageDataUrl?: string;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseDataUrl(dataUrl?: string): { mimeType: string; data: string } | null {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
  return { mimeType, data: match[2] };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'atelier-fullstack',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/studio/generate', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Open Settings > Secrets to add your Gemini API key.',
      });
      return;
    }

    const body = (req.body || {}) as StudioRequestBody;
    const userPrompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1200) : '';
    const garmentType = VALID_GARMENTS.includes(body.garmentType as (typeof VALID_GARMENTS)[number])
      ? (body.garmentType as string)
      : 'anarkali';
    const fabricId = VALID_FABRICS.includes(body.fabricId as (typeof VALID_FABRICS)[number])
      ? (body.fabricId as string)
      : 'silk-georgette';
    const neckline = VALID_NECKLINES.includes(body.neckline as (typeof VALID_NECKLINES)[number])
      ? (body.neckline as string)
      : 'boat-neck';
    const sleeve = VALID_SLEEVES.includes(body.sleeve as (typeof VALID_SLEEVES)[number])
      ? (body.sleeve as string)
      : 'full-fitted';
    const length = VALID_LENGTHS.includes(body.length as (typeof VALID_LENGTHS)[number])
      ? (body.length as string)
      : 'floor';
    const embroidery = VALID_EMBROIDERIES.includes(body.embroidery as (typeof VALID_EMBROIDERIES)[number])
      ? (body.embroidery as string)
      : 'zardozi-gold';
    const colorName = typeof body.primaryColorName === 'string' ? body.primaryColorName.slice(0, 60) : 'Maroon';
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';

    const parsedImage = parseDataUrl(body.referenceImageDataUrl);

    const instruction = [
      'You are the Master Couturier AI for ATELIER, an Indian & international luxury made-to-order fashion house.',
      'Analyze the client prompt, optional inspiration image, and current studio parameters to draft a cohesive bespoke garment specification.',
      'If the client prompt or reference image explicitly asks for a different silhouette, fabric, neckline, sleeve, length, or embroidery, suggest the best matching enum value; otherwise preserve the current selection.',
      `Allowed garmentType: ${VALID_GARMENTS.join(', ')}`,
      `Allowed fabricId: ${VALID_FABRICS.join(', ')}`,
      `Allowed neckline: ${VALID_NECKLINES.join(', ')}`,
      `Allowed sleeve: ${VALID_SLEEVES.join(', ')}`,
      `Allowed length: ${VALID_LENGTHS.join(', ')}`,
      `Allowed embroidery: ${VALID_EMBROIDERIES.join(', ')}`,
    ].join('\n');

    const promptText = [
      `Client Design Title: ${title || 'Untitled Custom Look'}`,
      `Client Description: ${userPrompt || 'Balanced luxury silhouette tailored with clean lines.'}`,
      `Current Selection -> garmentType: ${garmentType}, fabricId: ${fabricId}, primaryColor: ${colorName}, neckline: ${neckline}, sleeve: ${sleeve}, length: ${length}, embroidery: ${embroidery}`,
      'Produce the JSON couture specification now.',
    ].join('\n');

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (parsedImage) {
      parts.push({ inlineData: parsedImage });
    }
    parts.push({ text: promptText });

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: instruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedTitle: {
                type: Type.STRING,
                description: 'Refined editorial garment title under 60 characters.',
              },
              atelierNotes: {
                type: Type.STRING,
                description: 'Concise 2-3 sentence couture construction, drape, and finishing direction.',
              },
              stylingNotes: {
                type: Type.STRING,
                description: '1 sentence accessory and occasion pairing suggestion.',
              },
              craftSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 concrete artisan pattern-making or hand-finishing steps.',
              },
              recommendedGarmentType: { type: Type.STRING },
              recommendedFabricId: { type: Type.STRING },
              recommendedNeckline: { type: Type.STRING },
              recommendedSleeve: { type: Type.STRING },
              recommendedLength: { type: Type.STRING },
              recommendedEmbroidery: { type: Type.STRING },
            },
            required: [
              'suggestedTitle',
              'atelierNotes',
              'stylingNotes',
              'craftSteps',
              'recommendedGarmentType',
              'recommendedFabricId',
              'recommendedNeckline',
              'recommendedSleeve',
              'recommendedLength',
              'recommendedEmbroidery',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      const pickEnum = <T extends readonly string[]>(val: unknown, allowed: T, fallback: string): string =>
        typeof val === 'string' && allowed.includes(val) ? val : fallback;

      res.json({
        suggestedTitle:
          typeof parsed.suggestedTitle === 'string' && parsed.suggestedTitle.trim()
            ? parsed.suggestedTitle.trim().slice(0, 100)
            : title || `${colorName} Couture Piece`,
        atelierNotes:
          typeof parsed.atelierNotes === 'string' && parsed.atelierNotes.trim()
            ? parsed.atelierNotes.trim().slice(0, 600)
            : 'Balanced couture pattern tailored to your silhouette and fabric drape preferences.',
        stylingNotes:
          typeof parsed.stylingNotes === 'string' && parsed.stylingNotes.trim()
            ? parsed.stylingNotes.trim().slice(0, 300)
            : 'Pair with understated metallic heels and heirloom earrings for evening light.',
        craftSteps: Array.isArray(parsed.craftSteps)
          ? parsed.craftSteps.filter((s): s is string => typeof s === 'string').slice(0, 4)
          : ['Bias pattern drafting', 'Internal French seam assembly', 'Hand-finished border inspection'],
        recommendedSpec: {
          garmentType: pickEnum(parsed.recommendedGarmentType, VALID_GARMENTS, garmentType),
          fabricId: pickEnum(parsed.recommendedFabricId, VALID_FABRICS, fabricId),
          neckline: pickEnum(parsed.recommendedNeckline, VALID_NECKLINES, neckline),
          sleeve: pickEnum(parsed.recommendedSleeve, VALID_SLEEVES, sleeve),
          length: pickEnum(parsed.recommendedLength, VALID_LENGTHS, length),
          embroidery: pickEnum(parsed.recommendedEmbroidery, VALID_EMBROIDERIES, embroidery),
        },
        modelUsed: 'gemini-4-hydrogen',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to generate design with Gemini API.';
      const status =
        message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
          ? 429
          : message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
            ? 403
            : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production bundle not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATELIER server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ATELIER server:', err);
  process.exit(1);
});
