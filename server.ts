import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { extractGroundingFromInteraction } from './src/utils/research.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB decoded binary limit
const MAX_CORPUS_ITEMS = 60;

// Shared server-side Gemini client (API key remains strictly server-side).
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function estimateBase64Bytes(b64: string): number {
  const clean = b64.replace(/\s+/g, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((clean.length * 3) / 4) - padding);
}

function stripDataUrlPrefix(value: string): string {
  const idx = value.indexOf(',');
  if (value.startsWith('data:') && idx !== -1) {
    return value.slice(idx + 1).trim();
  }
  return value.trim();
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (/PERMISSION_DENIED|API_KEY_INVALID|403/i.test(msg)) {
    return {
      status: 403,
      message: 'The Gemini API key was rejected or is missing permissions. Please verify it in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
    return {
      status: 429,
      message: 'Gemini API quota reached. Please retry shortly or check quota in Settings > Secrets.',
    };
  }
  if (/NOT_FOUND|404/i.test(msg)) {
    return {
      status: 404,
      message: 'Requested Gemini model was not found on the active endpoint.',
    };
  }
  return {
    status: 502,
    message: `Gemini request failed: ${msg.slice(0, 220)}`,
  };
}

// In-memory embedding cache keyed by `${id}:${textHash}` to avoid re-embedding static catalog items.
const embeddingCache = new Map<string, { vec: number[]; at: number }>();
const CACHE_TTL_MS = 60 * 60 * 1000;

function textFingerprint(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${text.length}:${(h >>> 0).toString(36)}`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '24mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(getAiClient()),
    });
  });

  // Analyze uploaded PDF, DOCX, XLSX, or PPTX documents with gemini-helium (Interactions API).
  app.post('/api/analyze-doc', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable document analysis.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const fileName = typeof body.fileName === 'string' ? body.fileName.trim().slice(0, 140) : 'document';
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const rawData = typeof body.data === 'string' ? stripDataUrlPrefix(body.data) : '';
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 600) : '';

    if (!ALLOWED_DOC_MIMES.has(mimeType)) {
      res.status(400).json({
        error: 'Unsupported file type. Upload a PDF (.pdf), Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) file.',
      });
      return;
    }
    if (!rawData) {
      res.status(400).json({ error: 'The uploaded file appears to be empty.' });
      return;
    }
    if (estimateBase64Bytes(rawData) > MAX_UPLOAD_BYTES) {
      res.status(413).json({ error: 'File exceeds the 15 MB upload limit.' });
      return;
    }

    const promptText = [
      `Analyze the attached file "${fileName}" for Ctrl+Data+Grow (an education initiative connecting engineering colleges and student chapters with senior industry leaders across AI & Agentic AI, Data Analytics, Business Intelligence, Distributed Systems, Platform Engineering, and Modern Tech Stacks).`,
      question
        ? `Answer this specific question grounded strictly in the document: ${question}`
        : 'Provide a concise executive summary, key takeaways, structured facts found in the file, and suggest the best matching Ctrl+Data+Grow domain and campus engagement format.',
      'Be faithful to the document only. If a field is not mentioned in the file, state "Not specified in document".',
    ].join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are an academic program analyst for Ctrl+Data+Grow. Extract accurate, grounded insights from uploaded syllabi, brochures, spreadsheets, and slide decks without fabricating facts.',
        input: [
          {
            type: 'document',
            mime_type: mimeType,
            data: rawData,
          },
          {
            type: 'text',
            text: promptText,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: {
                type: 'string',
                description: 'Concise 2-3 sentence summary grounded in the uploaded document.',
              },
              keyPoints: {
                type: 'array',
                items: { type: 'string' },
                description: 'Up to 6 concrete key points extracted from the file.',
              },
              extractedData: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    value: { type: 'string' },
                  },
                  required: ['label', 'value'],
                },
                description: 'Key structured fields such as audience, duration, prerequisites, dates, topics, or metrics.',
              },
              answer: {
                type: 'string',
                description: 'Direct answer to the user question grounded in the file, or general recommendation if no question was asked.',
              },
              suggestedDomain: {
                type: 'string',
                description: 'Best fitting Ctrl+Data+Grow domain (e.g., Artificial Intelligence & Agentic AI, Data Analytics, Business Intelligence, Distributed Systems, Platform Engineering, Modern Tech Stacks).',
              },
              suggestedFormat: {
                type: 'string',
                description: 'Best fitting engagement format (e.g., Guest Lectures & Tech Talks, Live Interactive Workshops, Interactive System Architecture Labs, Campus Hackathons, Data & BI Case Clinics).',
              },
              suggestedTitle: {
                type: 'string',
                description: 'A crisp campus session title derived from the document.',
              },
            },
            required: [
              'summary',
              'keyPoints',
              'extractedData',
              'answer',
              'suggestedDomain',
              'suggestedFormat',
              'suggestedTitle',
            ],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Gemini returned an empty response for this document.' });
        return;
      }

      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      res.json({
        ok: true,
        fileName,
        mimeType,
        result: parsed,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Semantic & multimodal search using gemini-embedding-2 (ai.models.embedContent) + cosine similarity.
  app.post('/api/semantic-search', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable smart semantic search.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const query = typeof body.query === 'string' ? body.query.trim().slice(0, 500) : '';
    const imageBase64 = typeof body.imageData === 'string' ? stripDataUrlPrefix(body.imageData) : '';
    const imageMime = typeof body.imageMime === 'string' ? body.imageMime.trim().toLowerCase() : '';
    const rawItems = Array.isArray(body.items) ? body.items.slice(0, MAX_CORPUS_ITEMS) : [];

    if (!query && !imageBase64) {
      res.status(400).json({ error: 'Enter a search query or attach an image to match against.' });
      return;
    }
    if (imageBase64 && !ALLOWED_IMAGE_MIMES.has(imageMime)) {
      res.status(400).json({ error: 'Unsupported reference image format. Use PNG, JPEG, or WebP.' });
      return;
    }
    if (imageBase64 && estimateBase64Bytes(imageBase64) > 8 * 1024 * 1024) {
      res.status(413).json({ error: 'Reference image exceeds the 8 MB limit.' });
      return;
    }

    interface CorpusItem {
      id: string;
      text: string;
    }

    const items: CorpusItem[] = rawItems
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return null;
        const obj = entry as Record<string, unknown>;
        const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 120) : '';
        const text = typeof obj.text === 'string' ? obj.text.trim().slice(0, 1200) : '';
        if (!id || !text) return null;
        return { id, text };
      })
      .filter((x): x is CorpusItem => Boolean(x));

    if (items.length === 0) {
      res.status(400).json({ error: 'Provide at least one item to rank.' });
      return;
    }

    try {
      // 1. Embed query (text, image, or multimodal combination)
      const queryParts: Array<string | { inlineData: { data: string; mimeType: string } }> = [];
      if (query) queryParts.push(query);
      if (imageBase64) {
        queryParts.push({
          inlineData: { data: imageBase64, mimeType: imageMime },
        });
      }

      const queryEmbedRes = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: queryParts.length === 1 ? queryParts[0] : queryParts,
      });

      const queryVec = queryEmbedRes.embeddings?.[0]?.values;
      if (!queryVec || queryVec.length === 0) {
        res.status(502).json({ error: 'Embedding service did not return a query vector.' });
        return;
      }

      // 2. Embed uncached corpus items in batches
      const now = Date.now();
      const vectorsById = new Map<string, number[]>();
      const missing: Array<{ id: string; key: string; text: string }> = [];

      for (const item of items) {
        const key = `${item.id}:${textFingerprint(item.text)}`;
        const cached = embeddingCache.get(key);
        if (cached && now - cached.at < CACHE_TTL_MS) {
          vectorsById.set(item.id, cached.vec);
        } else {
          missing.push({ id: item.id, key, text: item.text });
        }
      }

      if (missing.length > 0) {
        // gemini-embedding-2 treats an array in `contents` as parts of a single item,
        // so embed each uncached document separately with bounded concurrency.
        const CONCURRENCY = 6;
        for (let offset = 0; offset < missing.length; offset += CONCURRENCY) {
          const chunk = missing.slice(offset, offset + CONCURRENCY);
          const results = await Promise.all(
            chunk.map(async (m) => {
              const singleRes = await ai.models.embedContent({
                model: 'gemini-embedding-2',
                contents: m.text,
              });
              return { item: m, vec: singleRes.embeddings?.[0]?.values };
            }),
          );
          for (const { item: m, vec } of results) {
            if (vec && vec.length > 0) {
              embeddingCache.set(m.key, { vec, at: now });
              vectorsById.set(m.id, vec);
            }
          }
        }
      }

      // 3. Rank by cosine similarity
      const matches = items
        .map((item) => {
          const vec = vectorsById.get(item.id);
          const score = vec ? cosineSimilarity(queryVec, vec) : 0;
          return {
            id: item.id,
            score: Number(score.toFixed(4)),
            percent: Math.max(0, Math.min(100, Math.round(score * 100))),
          };
        })
        .sort((a, b) => b.score - a.score);

      res.json({
        ok: true,
        model: 'gemini-embedding-2',
        matches,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Live Google Search grounding using gemini-helium via Interactions API.
  app.post('/api/research/search', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable live Google Search research.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const query = typeof body.query === 'string' ? body.query.trim().slice(0, 400) : '';
    const hub = typeof body.hub === 'string' ? body.hub.trim().slice(0, 60) : 'All hubs';

    if (query.length < 3) {
      res.status(400).json({
        error: 'Enter a topic or question (at least 3 characters) to search live web sources.',
      });
      return;
    }

    const hubContext =
      hub && hub !== 'All hubs'
        ? `Focus especially on context relevant to engineering colleges and tech ecosystems in or around ${hub}, India when applicable.`
        : 'Focus on engineering education, student chapters, and industry readiness across India (especially Visakhapatnam, Hyderabad, and Bengaluru) when applicable.';

    const prompt = [
      `Research the following topic for Ctrl+Data+Grow (a campus-to-industry engineering education initiative): "${query}".`,
      hubContext,
      'Provide a concise, factual, up-to-date brief in 3-5 short paragraphs (plain text, no markdown tables or raw hashtags). Highlight practical workshop topics, verified recent trends, and concrete takeaways a faculty coordinator or student chapter can act on.',
    ].join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const grounded = extractGroundingFromInteraction(interaction);
      if (!grounded.answer) {
        res.status(502).json({
          error: 'Google Search grounding returned an empty response. Please try a narrower query.',
        });
        return;
      }

      res.json({
        ok: true,
        model: 'gemini-helium',
        query,
        hub,
        answer: grounded.answer,
        sources: grounded.sources,
        searchQueries: grounded.searchQueries,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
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
    const distAssets = path.resolve(distDir, 'src/assets');
    if (fs.existsSync(distAssets)) {
      app.use('/src/assets', express.static(distAssets));
    }
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        next();
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Ctrl+Data+Grow server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
