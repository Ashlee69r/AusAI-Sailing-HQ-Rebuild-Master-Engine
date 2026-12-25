import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const VALID_KANBAN_CATEGORIES = new Set([
  'SURVIVAL',
  'REVENUE',
  'COMMAND_CENTER',
  'EQUIPMENT',
  'BOAT_HQ',
  'CONTENT',
]);

let cachedAiClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  if (!cachedAiClient || cachedApiKey !== apiKey) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedAiClient;
}

function clampString(value: unknown, maxLen = 4000, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function safeParseJson<T>(rawText: string | undefined, fallback: T): T {
  if (!rawText) return fallback;
  const cleaned = rawText.trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

function isPrivateIpv4Tuple(a: number, b: number): boolean {
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (
    !lower ||
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '::' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.localhost')
  ) {
    return true;
  }

  // IPv6 unique-local (fc00::/7) and link-local (fe80::/10)
  if (/^(fc|fd)[0-9a-f]{2}:/i.test(lower) || /^fe[89ab][0-9a-f]:/i.test(lower)) {
    return true;
  }

  // IPv4-mapped IPv6 dotted quad (::ffff:127.0.0.1) or hex form (::ffff:7f00:1)
  if (lower.startsWith('::ffff:')) {
    const mapped = lower.slice(7);
    const mappedIpv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(mapped);
    if (mappedIpv4) {
      return isPrivateIpv4Tuple(Number(mappedIpv4[1]), Number(mappedIpv4[2]));
    }
    const mappedHex = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(mapped);
    if (mappedHex) {
      const hi = parseInt(mappedHex[1], 16);
      const a = (hi >> 8) & 0xff;
      const b = hi & 0xff;
      return isPrivateIpv4Tuple(a, b);
    }
    return true;
  }

  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    return isPrivateIpv4Tuple(Number(ipv4Match[1]), Number(ipv4Match[2]));
  }
  return false;
}

function isSafeHttpUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    if (parsed.username || parsed.password) return false;
    return !isPrivateOrLoopbackHost(parsed.hostname);
  } catch {
    return false;
  }
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err || '');

  if (raw === 'GEMINI_API_KEY_MISSING') {
    return {
      status: 503,
      message:
        'Gemini API key is not configured. Please check your key in Settings > Secrets.',
    };
  }

  let code =
    typeof (err as { status?: unknown })?.status === 'number'
      ? Number((err as { status: number }).status)
      : 500;

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.error?.code === 'number') {
      code = parsed.error.code;
    }
  } catch {
    // Raw message is not JSON
  }

  if (code === 429 || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini API quota or rate limit reached. Please wait a moment and try again.',
    };
  }
  if (code === 503 || raw.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message: 'Gemini model is experiencing temporary high demand. Please retry in a few seconds.',
    };
  }
  if (code === 403 || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'Gemini API authorization failed. Please verify your API key in Settings > Secrets.',
    };
  }
  if (code === 404 || raw.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'The requested Gemini model or resource was not found. Please verify model availability.',
    };
  }
  if (code === 400) {
    return {
      status: 400,
      message: 'The AI request parameters could not be processed. Please refine your prompt and retry.',
    };
  }

  // Log raw diagnostic server-side without leaking internal error details to clients
  console.error('[AusAI API Error]', raw.slice(0, 500));
  return {
    status: code >= 400 && code < 600 ? code : 500,
    message: 'Unable to complete the AI request right now. Please try again shortly.',
  };
}

async function withTransientRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const { status } = extractGeminiError(err);
      if (status !== 503 || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 1200));
    }
  }
  throw lastError;
}

// Lightweight sliding-window rate limiter for AI endpoints (30 req/min per IP)
const aiRateBuckets = new Map<string, number[]>();
const AI_RATE_WINDOW_MS = 60_000;
const AI_RATE_MAX_REQUESTS = 30;

function aiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const timestamps = (aiRateBuckets.get(clientIp) || []).filter(
    (ts) => now - ts < AI_RATE_WINDOW_MS
  );
  const oldest = timestamps[0] ?? now;
  const resetEpochSec = Math.ceil((oldest + AI_RATE_WINDOW_MS) / 1000);
  res.setHeader('X-RateLimit-Limit', String(AI_RATE_MAX_REQUESTS));
  res.setHeader('X-RateLimit-Reset', String(resetEpochSec));
  if (timestamps.length >= AI_RATE_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((AI_RATE_WINDOW_MS - (now - oldest)) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.setHeader('X-RateLimit-Remaining', '0');
    return res.status(429).json({
      error: 'Too many AI requests in a short window. Please wait a minute before trying again.',
    });
  }
  timestamps.push(now);
  aiRateBuckets.set(clientIp, timestamps);
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, AI_RATE_MAX_REQUESTS - timestamps.length)));
  // Prevent unbounded memory growth
  if (aiRateBuckets.size > 1000) {
    const oldestKey = aiRateBuckets.keys().next().value;
    if (oldestKey) aiRateBuckets.delete(oldestKey);
  }
  return next();
}

function ensureJsonObject(req: Request, res: Response, next: NextFunction) {
  const contentType = req.headers['content-type'] || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json.' });
  }
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object.' });
  }
  return next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Baseline security headers (iframe-compatible: never emit X-Frame-Options)
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/ai/dispatch', aiRateLimiter, ensureJsonObject, async (req: Request, res: Response) => {
    try {
      const prompt = clampString(req.body.prompt, 6000);
      if (!prompt) {
        return res.status(400).json({ error: 'A directive prompt is required.' });
      }

      const agentName = clampString(req.body.agentName, 120, 'AusAI Operational Agent');
      const roleTitle = clampString(req.body.roleTitle, 200, 'Systems & Business Rebuild');
      const context = clampString(
        req.body.context,
        2000,
        'Brisbane / Moreton Bay, Queensland. Rebuilding AusAI from $0 capital into a profitable SME IT/AI business and solar-powered sailing HQ.'
      );

      const ai = getAiClient();
      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Agent Role: ${agentName} (${roleTitle})
Operational Context: ${context}

User Directive:
${prompt}`,
          config: {
            systemInstruction:
              'You are an AusAI operational agent supporting an Australian IT veteran (25+ years experience) based in Brisbane, Queensland. Keep output concrete, practical, zero-hype, strictly grounded in Australian small business reality (AUD pricing, PayID, local trades/SMEs, MSQ rules, open-source $0 tools). Provide actionable steps, exact commands or scripts where helpful, and up to 3 concrete Kanban tasks.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                executionLog: {
                  type: Type.STRING,
                  description: 'Detailed plain-text operational response, steps, or code output.',
                },
                suggestedTasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      category: {
                        type: Type.STRING,
                        description:
                          'One of: SURVIVAL, REVENUE, COMMAND_CENTER, EQUIPMENT, BOAT_HQ, CONTENT',
                      },
                      estimatedHours: { type: Type.NUMBER },
                      costAud: { type: Type.NUMBER },
                    },
                    required: ['title', 'description', 'category', 'estimatedHours', 'costAud'],
                  },
                },
              },
              required: ['executionLog', 'suggestedTasks'],
            },
          },
        })
      );

      const parsed = safeParseJson<{
        executionLog?: unknown;
        suggestedTasks?: unknown[];
      }>(response.text, {
        executionLog: response.text ?? 'Unable to parse structured response.',
        suggestedTasks: [],
      });

      const rawTasks = Array.isArray(parsed.suggestedTasks) ? parsed.suggestedTasks : [];
      const sanitizedTasks = rawTasks.slice(0, 5).map((task) => {
        const t = (task && typeof task === 'object' ? task : {}) as Record<string, unknown>;
        const rawCat = typeof t.category === 'string' ? t.category.trim().toUpperCase() : 'REVENUE';
        const hours = Number(t.estimatedHours);
        const cost = Number(t.costAud);
        return {
          title: clampString(t.title, 180, 'Operational Follow-up Task'),
          description: clampString(t.description, 600, 'Action generated by AusAI dispatcher.'),
          category: VALID_KANBAN_CATEGORIES.has(rawCat) ? rawCat : 'REVENUE',
          estimatedHours: Number.isFinite(hours) ? Math.min(200, Math.max(0.25, hours)) : 1.5,
          costAud: Number.isFinite(cost) ? Math.min(50000, Math.max(0, cost)) : 0,
        };
      });

      return res.json({
        executionLog: clampString(
          parsed.executionLog,
          16000,
          response.text ?? 'No operational log returned.'
        ),
        suggestedTasks: sanitizedTasks,
      });
    } catch (err: unknown) {
      const { status, message } = extractGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/tailor-copy', aiRateLimiter, ensureJsonObject, async (req: Request, res: Response) => {
    try {
      const mode = req.body.mode === 'proposal' ? 'proposal' : 'outreach';
      const businessName = clampString(req.body.businessName, 160, 'Local Business');
      const contactName = clampString(req.body.contactName, 120, 'Mate');
      const location = clampString(req.body.location, 160, 'Brisbane, QLD');
      const industry = clampString(req.body.industry, 160, 'Trades / SME');
      const painPoint = clampString(req.body.painPoint, 800, 'Manual admin and slow quoting');
      const serviceName = clampString(req.body.serviceName, 200, 'Workflow Automation');
      const priceAudRaw = req.body.priceAud;
      const priceAud =
        typeof priceAudRaw === 'number' || typeof priceAudRaw === 'string'
          ? String(priceAudRaw).slice(0, 60)
          : 'Fixed Price';
      const customNotes = clampString(req.body.customNotes, 1500, 'None');

      const ai = getAiClient();
      const instruction =
        mode === 'proposal'
          ? 'Draft a crisp, practical, zero-hype Australian fixed-price client proposal email in plain text. Include clear deliverables, Australian Privacy Principles reassurance, and PayID/BSB commencement terms. Never invent fake testimonials or certifications.'
          : 'Draft a short, direct, friendly Australian small-business outreach message (SMS or email depending on context). No buzzwords, no AI hype, focus purely on solving a concrete operational problem.';

      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Mode: ${mode}
Contact Name: ${contactName}
Business Name: ${businessName}
Location: ${location}
Industry: ${industry}
Service / Offer: ${serviceName}
Price: ${typeof priceAudRaw === 'number' ? `$${priceAud} AUD` : priceAud}
Pain Point: ${painPoint}
Additional Context: ${customNotes}`,
          config: {
            systemInstruction: instruction,
          },
        })
      );

      return res.json({ text: response.text ?? '' });
    } catch (err: unknown) {
      const { status, message } = extractGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/generate-social', aiRateLimiter, ensureJsonObject, async (req: Request, res: Response) => {
    try {
      const headline = clampString(req.body.headline, 400);
      if (!headline) {
        return res.status(400).json({ error: 'Headline is required.' });
      }
      const summary = clampString(req.body.summary, 1500);
      const relevance = clampString(req.body.relevance, 1000);

      const ai = getAiClient();
      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Headline: ${headline}
Summary: ${summary}
Relevance to Australian SMEs & AusAI: ${relevance}`,
          config: {
            systemInstruction:
              'Generate three authentic, anti-hype social media posts for AusAI (Brisbane IT veteran rebuilding from $0 into an independent AI consultancy and sailing HQ). Write in natural Australian English without emoji clutter or corporate clichés.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                linkedIn: { type: Type.STRING },
                youtubeShortScript: { type: Type.STRING },
                facebookGroup: { type: Type.STRING },
              },
              required: ['linkedIn', 'youtubeShortScript', 'facebookGroup'],
            },
          },
        })
      );

      const parsed = safeParseJson(response.text, {
        linkedIn: '',
        youtubeShortScript: '',
        facebookGroup: '',
      });
      return res.json({
        linkedIn: clampString(parsed.linkedIn, 4000),
        youtubeShortScript: clampString(parsed.youtubeShortScript, 4000),
        facebookGroup: clampString(parsed.facebookGroup, 4000),
      });
    } catch (err: unknown) {
      const { status, message } = extractGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/research-live', aiRateLimiter, ensureJsonObject, async (req: Request, res: Response) => {
    try {
      const query = clampString(req.body.query, 600);
      if (!query) {
        return res.status(400).json({ error: 'Research query is required.' });
      }

      const ai = getAiClient();
      const checkedAt = new Date().toISOString().substring(0, 10);

      try {
        const response = await withTransientRetry(() =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `Research the following topic with a strict focus on verified current facts, dates, AUD pricing, and official Australian / Queensland sources where applicable:

${query}`,
            config: {
              systemInstruction:
                'You are a factual Australian market and maritime research analyst for AusAI in Brisbane, QLD. Summarize verified facts, current eligibility dates, exact AUD fee figures, and practical implications concisely in plain text with zero hype. Distinguish verified published facts from estimates.',
              tools: [{ googleSearch: {} }],
            },
          })
        );

        const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const sources = rawChunks
          .map((chunk) => ({
            title: clampString(chunk.web?.title, 180, 'Verified Web Source'),
            uri: chunk.web?.uri || '',
          }))
          .filter((s) => isSafeHttpUrl(s.uri))
          .slice(0, 8);

        return res.json({
          summary: response.text ?? 'No research output returned.',
          sources,
          checkedAt,
          grounded: true,
        });
      } catch (searchErr: unknown) {
        const { status } = extractGeminiError(searchErr);
        if (status !== 429) {
          throw searchErr;
        }

        const fallbackResponse = await withTransientRetry(() =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `Provide an analytical Australian & Queensland briefing on the topic below. Note: Live web search grounding was unavailable for this request, so explicitly highlight what must be checked directly on official .gov.au / vendor sites rather than guessing real-time prices or closing dates.

Topic:
${query}`,
            config: {
              systemInstruction:
                'You are a factual Australian market and maritime research analyst for AusAI in Brisbane, QLD. Summarize established structural facts and what to verify directly on official portals (business.qld.gov.au, business.gov.au, msq.qld.gov.au, openrouter.ai). Never invent URLs, fake citations, or unverified live pricing.',
            },
          })
        );

        return res.json({
          summary: fallbackResponse.text ?? 'No research output returned.',
          sources: [],
          checkedAt,
          grounded: false,
          groundingNotice:
            'Live web search grounding quota is unavailable on this API key. Showing ungrounded AI briefing—confirm live dates and fees on official .gov.au or vendor portals.',
        });
      }
    } catch (err: unknown) {
      const { status, message } = extractGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // Return clean JSON 404 for unknown API paths instead of SPA HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    return res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Malformed JSON, oversized payload, and generic /api/* error handler (never leak stack traces)
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    const errObj = err as { status?: number; type?: string; message?: string };
    if (errObj?.type === 'entity.too.large' || errObj?.status === 413) {
      return res.status(413).json({ error: 'Request payload exceeds the 256 KB limit.' });
    }
    if (err instanceof SyntaxError && errObj?.status === 400) {
      return res.status(400).json({ error: 'Malformed JSON request payload.' });
    }
    if (req.path.startsWith('/api/')) {
      console.error('[AusAI Server Error]', errObj?.message || 'Unhandled API error');
      return res.status(500).json({ error: 'Internal server error.' });
    }
    return next(err);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AusAI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AusAI server:', err);
  process.exit(1);
});
