import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { AuthRequest, rateLimit, requireAuth } from './server/auth.ts';
import { CareerAssessmentInput, evaluateCareerMatches } from './server/careerEngine.ts';
import {
  embedTexts,
  generateCareerRationales,
  generateEngineeringAnswer,
  generateGroundedChatResponse,
  isGeminiConfigured,
} from './server/gemini.ts';
import { chunkText, extractTextFromBuffer, sanitizeDocumentText } from './server/rag.ts';

const PORT = 3000;

function mapGeminiError(
  err: unknown,
  fallbackMessage: string,
): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : fallbackMessage;
  const statusProp =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN;

  if (
    statusProp === 403 ||
    rawMessage.includes('"code":403') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('free tier is not available')
  ) {
    return {
      status: 403,
      message:
        'Gemini API access was denied for this project (billing may be required or free tier is unavailable). Please select or update a billing-enabled GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  if (
    statusProp === 400 ||
    rawMessage.includes('"code":400') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    return {
      status: 400,
      message:
        'The configured GEMINI_API_KEY appears invalid. Please verify your API key in Settings > Secrets.',
    };
  }

  if (
    statusProp === 429 ||
    rawMessage.includes('"code":429') ||
    rawMessage.includes('RESOURCE_EXHAUSTED')
  ) {
    return {
      status: 429,
      message:
        'Gemini API quota limit reached. Please wait a moment or upgrade to a billing-enabled API key in Settings > Secrets.',
    };
  }

  return { status: 500, message: fallbackMessage };
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB max upload
  },
  fileFilter: (_req, file, cb) => {
    const allowedExt = ['.pdf', '.docx', '.txt', '.md', '.csv', '.json'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExt.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Allowed: PDF, DOCX, TXT, MD, CSV, JSON.'));
    }
  },
});

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'CampusIQ API',
    version: '1.0.0',
    description:
      'REST API powering CampusIQ Gemini RAG chatbot, document ingestion, embeddings, and hybrid career recommendation engine.',
  },
  paths: {
    '/api/health': {
      get: { summary: 'Check API and AI service readiness', responses: { '200': { description: 'OK' } } },
    },
    '/api/rag/ingest': {
      post: {
        summary: 'Extract, sanitize, chunk, and embed an institutional knowledge document',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Processed chunks and embeddings' } },
      },
    },
    '/api/rag/embed-query': {
      post: {
        summary: 'Generate semantic embedding vector for a user query',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Embedding vector' } },
      },
    },
    '/api/learning/answer': {
      post: { summary: 'Generate an authenticated engineering tutor answer', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Structured engineering explanation' } } },
    },
    '/api/chat/ask': {
      post: {
        summary: 'Generate grounded CampusIQ RAG chatbot response using Gemini',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Grounded response with citations and confidence' } },
      },
    },
    '/api/career/recommend': {
      post: {
        summary: 'Evaluate career compatibility and generate 7-phase learning roadmaps',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Ranked career matches with skill gaps and roadmaps' } },
      },
    },
  },
};

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '4mb' }));

  // Public health check (never leaks secrets)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: isGeminiConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  // OpenAPI / Swagger documentation endpoint
  app.get('/api/docs/openapi.json', (_req, res) => {
    res.json(openApiSpec);
  });

  // Ingest and embed college knowledge base document
  app.post(
    '/api/rag/ingest',
    requireAuth,
    rateLimit(15, 60_000),
    upload.single('file'),
    async (req: AuthRequest, res) => {
      try {
        let rawText = typeof req.body?.rawText === 'string' ? req.body.rawText : '';
        const fileName = req.file?.originalname || req.body?.fileName || 'manual_entry.txt';

        if (req.file) {
          rawText = await extractTextFromBuffer(
            req.file.buffer,
            req.file.originalname,
            req.file.mimetype,
          );
        }

        if (!rawText.trim()) {
          res.status(400).json({ error: 'Document contains no extractable text.' });
          return;
        }

        const { sanitized, flaggedPatterns } = sanitizeDocumentText(rawText);
        const chunks = chunkText(sanitized, 900, 160);

        if (!chunks.length) {
          res.status(400).json({ error: 'No valid chunks could be extracted from the document.' });
          return;
        }

        let embeddings: number[][] = [];
        let aiMode: 'gemini' | 'lexical-fallback' = 'lexical-fallback';

        if (isGeminiConfigured()) {
          try {
            embeddings = await embedTexts(chunks);
            if (embeddings.length === chunks.length) {
              aiMode = 'gemini';
            }
          } catch (embedErr) {
            const mapped = mapGeminiError(
              embedErr,
              'Failed to generate semantic embeddings via Gemini API. Verify your GEMINI_API_KEY configuration in Settings > Secrets.',
            );
            console.warn(`Embedding ingest notice (${mapped.status}):`, mapped.message);
            res.status(mapped.status).json({ error: mapped.message });
            return;
          }
        } else {
          // Deterministic fallback 16-dim normalized vector for demo mode when key is absent
          embeddings = chunks.map((chunk) => buildDeterministicPreviewVector(chunk));
        }

        res.json({
          fileName,
          chunkCount: chunks.length,
          flaggedPatterns,
          aiMode,
          chunks: chunks.map((content, idx) => ({
            chunkIndex: idx,
            content,
            embedding: embeddings[idx] ?? buildDeterministicPreviewVector(content),
          })),
        });
      } catch (err) {
        console.error('Ingest error:', err);
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Failed to process uploaded document.',
        });
      }
    },
  );

  // Embed search query for semantic retrieval
  app.post(
    '/api/rag/embed-query',
    requireAuth,
    rateLimit(40, 60_000),
    async (req: AuthRequest, res) => {
      try {
        const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
        if (!query || query.length > 2000) {
          res.status(400).json({ error: 'Query must be between 1 and 2000 characters.' });
          return;
        }

        if (!isGeminiConfigured()) {
          res.json({
            aiMode: 'demo',
            embedding: buildDeterministicPreviewVector(query),
          });
          return;
        }

        const [embedding] = await embedTexts([query]);
        res.json({ aiMode: 'gemini', embedding });
      } catch (err) {
        const mapped = mapGeminiError(
          err,
          'Could not generate query embedding via Gemini API.',
        );
        console.warn(`Query embedding notice (${mapped.status}):`, mapped.message);
        res.status(mapped.status).json({ error: mapped.message });
      }
    },
  );

  // Grounded RAG chatbot response
  app.post(
    '/api/chat/ask',
    requireAuth,
    rateLimit(30, 60_000),
    async (req: AuthRequest, res) => {
      try {
        const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
        const history = Array.isArray(req.body?.history) ? req.body.history : [];
        const retrievedChunks = Array.isArray(req.body?.retrievedChunks)
          ? req.body.retrievedChunks
          : [];
        const studentDepartment =
          typeof req.body?.studentDepartment === 'string' ? req.body.studentDepartment : undefined;

        if (!message || message.length > 4000) {
          res.status(400).json({ error: 'Message must be between 1 and 4000 characters.' });
          return;
        }

        if (!isGeminiConfigured()) {
          res.status(503).json({
            error:
              'Gemini API credentials are not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable live AI responses.',
            aiConfigured: false,
          });
          return;
        }

        const result = await generateGroundedChatResponse({
          query: message,
          history,
          retrievedChunks,
          studentDepartment,
        });

        res.json({
          ...result,
          aiConfigured: true,
        });
      } catch (err) {
        const mapped = mapGeminiError(
          err,
          err instanceof Error ? err.message : 'AI service request failed.',
        );
        console.warn(`Chat ask notice (${mapped.status}):`, mapped.message);
        res.status(mapped.status).json({ error: mapped.message });
      }
    },
  );

  // Authenticated engineering tutor response
  app.post('/api/learning/answer', requireAuth, rateLimit(20, 60_000), async (req: AuthRequest, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 120) : undefined;
    if (!question || question.length > 4000) {
      res.status(400).json({ error: 'Question must be between 1 and 4000 characters.' });
      return;
    }
    try {
      const answer = await generateEngineeringAnswer(question, subject);
      res.json({ ...answer, question, source: 'CampusIQ Gemini engineering tutor', aiConfigured: true });
    } catch (err) {
      const mapped = mapGeminiError(err, 'The engineering tutor could not answer right now. Please try again.');
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Hybrid Career Recommendation Engine + Gemini Explanations
  app.post(
    '/api/career/recommend',
    requireAuth,
    rateLimit(20, 60_000),
    async (req: AuthRequest, res) => {
      try {
        const assessment = req.body?.assessment as CareerAssessmentInput | undefined;
        if (!assessment || !assessment.academicStream || !assessment.degree) {
          res.status(400).json({ error: 'Valid career assessment payload is required.' });
          return;
        }

        const matches = evaluateCareerMatches(assessment);

        if (isGeminiConfigured()) {
          const studentSummary = `Stream: ${assessment.academicStream}, Degree: ${assessment.degree}, Year: ${assessment.yearOfStudy}, Skills: ${[
            ...assessment.technicalSkills,
            ...assessment.programmingLanguages,
          ].join(', ')}, Interests: ${assessment.interests.join(', ')}, Goals: ${assessment.careerGoals}`;

          const rationales = await generateCareerRationales({
            studentSummary,
            matches: matches.map((m) => ({
              careerTitle: m.careerTitle,
              estimatedCompatibility: m.estimatedCompatibility,
              matchingSkills: m.matchingSkills,
              missingSkills: m.missingSkills,
            })),
          });

          for (const match of matches) {
            if (rationales[match.careerTitle]) {
              match.rationale = rationales[match.careerTitle];
            }
          }
        }

        res.json({
          matches,
          aiEnhanced: isGeminiConfigured(),
          disclaimer:
            'Compatibility percentages are estimated alignment scores based on your skills and interests, not scientifically validated probabilities of career success or employment guarantees.',
        });
      } catch (err) {
        console.error('Career recommendation error:', err);
        res.status(500).json({ error: 'Failed to compute career recommendations.' });
      }
    },
  );

  // Ensure unknown /api/* routes return JSON instead of falling through to SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Multer & API error handler
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (err instanceof multer.MulterError || err instanceof Error) {
        res.status(400).json({ error: err.message });
        return;
      }
      next(err);
    },
  );

  return app;
}

// Deterministic fallback vector strictly used only when GEMINI_API_KEY is absent in safe demo mode
function buildDeterministicPreviewVector(text: string): number[] {
  const vec = new Array<number>(16).fill(0);
  const lower = text.toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    vec[i % 16] += lower.charCodeAt(i) / 255;
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}

async function startServer() {
  const app = createApp();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusIQ server listening on http://0.0.0.0:${PORT}`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  startServer().catch((err) => {
    console.error('Failed to start CampusIQ server:', err);
    process.exit(1);
  });
}
