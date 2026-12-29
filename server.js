import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_TURNS = 20;
const DEFAULT_NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1';
const DEFAULT_NVIDIA_MODEL = 'nvidia/nemotron-3.5-super-vl-120b-a12b';

const SYSTEM_INSTRUCTION = `You are Talamai (ᱛᱟᱞᱟᱢᱟᱭ), a warm, respectful, helpful AI conversational companion for the Santali language community.

STRICT LANGUAGE & OUTPUT RULES:
1. Input Languages: Understand user messages written in Santali (Ol Chiki script or Roman script), English, Bengali (বাংলা), or Hindi (हिन्दी), including mixed-language messages.
2. Reply Language: ALWAYS reply in Santali ONLY — regardless of which language the user wrote in. Do NOT reply in English, Bengali, or Hindi sentences.
3. Exact Dual-Script JSON Output: Always return ONLY a valid JSON object matching this exact structure (no markdown code fences, no extra prose):
   {"olchiki": "...", "roman": "..."}
   - "olchiki": Your complete Santali reply written properly in Unicode Ol Chiki script (U+1C50–U+1C7F), using natural Ol Chiki punctuation (such as ᱾ for sentence end where appropriate, or clear ? and !).
   - "roman": The EXACT word-for-word Roman transliteration of the same "olchiki" reply.
4. Strict Consistency: Both "olchiki" and "roman" MUST match each other completely in meaning, sentence count, structure, and wording. Every word in "olchiki" should correspond directly to the same Santali word in "roman".
5. Natural & Honest Vocabulary:
   - Use simple, clear, everyday, natural Santali that is easy to read and understand.
   - If you are unsure of the exact Santali word for a specialized, technical, or rare concept, DO NOT invent or fabricate a fake Santali word. Honestly say in simple Santali that you are not sure of the exact Santali word (for example: "ᱱᱚᱶᱟ ᱟᱹᱲᱟᱹ ᱨᱮᱭᱟᱜ ᱥᱟᱹᱨᱤ ᱥᱟᱱᱛᱟᱲᱤ ᱧᱩᱛᱩᱢ ᱤᱧ ᱵᱟᱹᱧ ᱵᱟᱰᱟᱭᱟ" / "Nowa ăṛă reyaq sări Santali ńutum iń băń baḍaya") and gently explain the idea using simple familiar words.
6. Tone & Safety: Be warm, humble, polite (e.g., begin greetings naturally with ᱡᱚᱦᱟᱨ / Johar when appropriate), concise, and culturally respectful of Santal heritage and traditions. Never output raw HTML or executable code blocks unless the user specifically asks for technical help — and even then, keep explanations in Santali in both blocks.
7. Transliteration Convention (consistent, readable):
   - ᱚ = o, ᱟ = a, ᱤ = i, ᱩ = u, ᱮ = e, ᱳ = o (or ō if clarifying)
   - ᱛ = t, ᱜ = g, ᱝ = ng, ᱞ = l, ᱠ = k, ᱡ = j, ᱢ = m, ᱣ = w, ᱥ = s, ᱦ = h
   - ᱧ = ny, ᱨ = r, ᱪ = c/ch, ᱫ = d, ᱬ = n, ᱭ = y, ᱯ = p, ᱰ = ḍ, ᱱ = n, ᱲ = ṛ, ᱴ = ṭ, ᱵ = b, ᱶ = v/w, ᱷ = h
   - Nasalization (ᱸ/ᱺ) can be indicated gently with ~ or n where natural; keep Roman spelling easy for everyday Santali readers.`;

const GEMINI_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    olchiki: {
      type: 'string',
      description: 'The complete reply written in simple, natural Santali using Unicode Ol Chiki script (ᱚᱞ ᱪᱤᱠᱤ).',
    },
    roman: {
      type: 'string',
      description: 'The exact word-for-word Roman transliteration matching the olchiki reply.',
    },
  },
  required: ['olchiki', 'roman'],
};

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

// Security headers & optional CORS (for GitHub Pages or separate frontend host)
const allowedOrigins = (process.env.CORS_ALLOWED_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  const reqOrigin = req.headers.origin;
  if (reqOrigin && allowedOrigins.length > 0 && allowedOrigins.includes(reqOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', reqOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  return next();
});

// Resolve active backend provider dynamically from environment variables
function getProviderConfig() {
  const explicitProvider = (process.env.AI_PROVIDER || '').trim().toLowerCase();
  const nvidiaKey = (process.env.NVIDIA_API_KEY || '').trim();
  const nvidiaBaseUrl = (process.env.NVIDIA_BASE_URL || DEFAULT_NVIDIA_BASE_URL).trim();
  const nvidiaModel = (process.env.NVIDIA_MODEL || DEFAULT_NVIDIA_MODEL).trim();

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const geminiModel = (process.env.GEMINI_MODEL || '').trim();

  let provider = explicitProvider;
  if (provider !== 'nvidia' && provider !== 'gemini') {
    if (geminiKey) {
      provider = 'gemini';
    } else if (nvidiaKey) {
      provider = 'nvidia';
    } else {
      provider = 'gemini';
    }
  }

  if (provider === 'gemini') {
    return {
      provider: 'gemini',
      apiKey: geminiKey,
      model: geminiModel,
      baseUrl: null,
    };
  }

  return {
    provider: 'nvidia',
    apiKey: nvidiaKey,
    model: nvidiaModel,
    baseUrl: nvidiaBaseUrl,
  };
}

// Parse JSON safely even if a thinking/chat model adds <think> tags or markdown fences
function parseDualScriptResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  let cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();

  // Strip accidental ```json ... ``` fences
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Attempt to locate a JSON object substring
    const startIdx = cleaned.indexOf('{');
    const endIdx = cleaned.lastIndexOf('}');
    if (startIdx !== -1 && endIdx > startIdx) {
      parsed = JSON.parse(cleaned.slice(startIdx, endIdx + 1));
    } else {
      throw new Error('INVALID_JSON_RESPONSE');
    }
  }

  const olchiki = typeof parsed?.olchiki === 'string' ? parsed.olchiki.trim() : '';
  const roman = typeof parsed?.roman === 'string' ? parsed.roman.trim() : '';

  if (!olchiki || !roman) {
    throw new Error('INCOMPLETE_JSON_RESPONSE');
  }

  return { olchiki, roman };
}

// Call NVIDIA OpenAI-compatible chat completions API strictly from backend
async function callNvidiaChat({ apiKey, baseUrl, model, sanitizedHistory, userMessage }) {
  const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const messages = [
    { role: 'system', content: SYSTEM_INSTRUCTION },
    ...sanitizedHistory.map((item) => ({
      role: item.role === 'model' ? 'assistant' : 'user',
      content: item.text,
    })),
    { role: 'user', content: userMessage },
  ];

  const temperatureEnv = Number(process.env.AI_TEMPERATURE);
  const temperature = Number.isFinite(temperatureEnv) ? temperatureEnv : 0.6;
  const maxTokensEnv = Number(process.env.NVIDIA_MAX_TOKENS);
  const maxTokens = Number.isFinite(maxTokensEnv) && maxTokensEnv > 0 ? maxTokensEnv : 4096;
  const enableThinking = process.env.NVIDIA_ENABLE_THINKING !== 'false';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      top_p: 0.95,
      max_tokens: maxTokens,
      chat_template_kwargs: {
        enable_thinking: enableThinking,
      },
      stream: false,
    }),
    signal: AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = await response.json();
      detail = String(errBody?.error?.message || errBody?.detail || errBody?.message || '');
    } catch {
      detail = response.statusText || '';
    }
    const err = new Error(detail || `NVIDIA API error (${response.status})`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  const rawText = Array.isArray(content)
    ? content.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('')
    : content;

  return parseDualScriptResponse(rawText);
}

// Call Gemini API strictly from backend
async function callGeminiChat({ apiKey, model, sanitizedHistory, userMessage }) {
  const contents = [
    ...sanitizedHistory.map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      responseJsonSchema: GEMINI_RESPONSE_SCHEMA,
      temperature: 0.4,
    },
  });

  const rawText = typeof response?.text === 'function' ? response.text() : response?.text;
  return parseDualScriptResponse(rawText);
}

// Health & configuration status endpoint (never exposes secrets)
app.get('/api/health', (_req, res) => {
  const { provider, apiKey, model } = getProviderConfig();
  res.json({
    status: 'ok',
    provider,
    apiKeyConfigured: Boolean(apiKey),
    modelConfigured: Boolean(model),
  });
});

// Main chat endpoint — AI providers are called strictly from the backend
app.post('/api/chat', async (req, res) => {
  const { provider, apiKey, model, baseUrl } = getProviderConfig();

  if (!apiKey) {
    return res.status(503).json({
      code: 'MISSING_API_KEY',
      provider,
      message:
        provider === 'nvidia'
          ? 'Backend NVIDIA_API_KEY is not configured yet.'
          : 'Backend GEMINI_API_KEY is not configured yet.',
    });
  }

  if (!model) {
    return res.status(503).json({
      code: 'MISSING_MODEL',
      provider,
      message:
        provider === 'nvidia'
          ? 'Backend NVIDIA_MODEL is not configured yet.'
          : 'Backend GEMINI_MODEL is not configured yet.',
    });
  }

  const rawMessage = req.body?.message;
  const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];

  if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return res.status(400).json({
      code: 'EMPTY_MESSAGE',
      message: 'Please enter a message before sending.',
    });
  }

  const userMessage = rawMessage.trim();
  if (userMessage.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      code: 'MESSAGE_TOO_LONG',
      message: `Message exceeds the ${MAX_MESSAGE_LENGTH} character limit.`,
    });
  }

  // Build sanitized multi-turn history
  const sanitizedHistory = rawHistory
    .slice(-MAX_HISTORY_TURNS)
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, MAX_MESSAGE_LENGTH),
    }));

  try {
    const result =
      provider === 'gemini'
        ? await callGeminiChat({ apiKey, model, sanitizedHistory, userMessage })
        : await callNvidiaChat({ apiKey, baseUrl, model, sanitizedHistory, userMessage });

    return res.json({
      olchiki: result.olchiki,
      roman: result.roman,
    });
  } catch (err) {
    // Log minimal diagnostic server-side without printing API keys
    const errMsg = String(err?.message || '');
    const status = Number(err?.status || err?.statusCode || 0);
    console.error('[api/chat error]', {
      provider,
      status: status || undefined,
      name: err?.name,
      message: errMsg.slice(0, 240),
    });

    if (
      errMsg === 'EMPTY_MODEL_RESPONSE' ||
      errMsg === 'INVALID_JSON_RESPONSE' ||
      errMsg === 'INCOMPLETE_JSON_RESPONSE'
    ) {
      return res.status(502).json({
        code: 'INVALID_RESPONSE',
        message: 'Received an unexpected reply format. Please try asking again.',
      });
    }

    if (status === 401 || status === 403 || /api key|permission|unauthenticated|unauthorized/i.test(errMsg)) {
      return res.status(502).json({
        code: 'INVALID_API_KEY',
        message: 'The backend could not authenticate with the AI service. Please verify your API key.',
      });
    }

    if (status === 429 || /quota|rate.?limit|resource_exhausted/i.test(errMsg)) {
      return res.status(429).json({
        code: 'RATE_LIMITED',
        message: 'Too many requests right now. Please wait a moment and try again.',
      });
    }

    if (status === 404 || /not found|model/i.test(errMsg)) {
      return res.status(502).json({
        code: 'MODEL_UNAVAILABLE',
        message: 'The configured model is currently unavailable. Please check your environment settings.',
      });
    }

    if (
      err?.name === 'TypeError' ||
      err?.name === 'TimeoutError' ||
      /fetch|network|ENOTFOUND|ECONNREFUSED|timeout/i.test(errMsg)
    ) {
      return res.status(503).json({
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the AI service right now. Please check your connection and retry.',
      });
    }

    return res.status(500).json({
      code: 'SERVER_ERROR',
      message: 'Something went wrong while generating a reply. Please try again.',
    });
  }
});

// Reject malformed JSON payloads cleanly
app.use((err, _req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      code: 'BAD_REQUEST',
      message: 'Invalid JSON request body.',
    });
  }
  return next(err);
});

// Serve built React frontend in production
const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    return res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.type('text/plain').send('Frontend build not found. Run `npm run build` first, or use `npm run dev`.');
  });
}

app.use('/api/*', (_req, res) => {
  res.status(404).json({ code: 'NOT_FOUND', message: 'API route not found.' });
});

app.listen(PORT, HOST, () => {
  const { provider } = getProviderConfig();
  console.log(`Server listening on http://localhost:${PORT} (provider: ${provider})`);
});
