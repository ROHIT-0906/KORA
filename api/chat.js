import { validateChatRequestBody } from '../server/chatValidation.js';
import { recommendResidencesFromQuery } from '../server/koraKnowledge.js';
import { checkRateLimit } from '../server/rateLimit.js';
import { ConciergeProviderError, requestConciergeCompletion } from '../server/aiProvider.js';

const UNAVAILABLE_MESSAGE =
  'AI assistance is temporarily unavailable. You can still explore the residences or request a private viewing.';

function sendJson(res, status, payload, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [header, value] of Object.entries(extraHeaders)) {
    res.setHeader(header, String(value));
  }
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }

  return new Promise((resolve) => {
    let data = '';
    let exceeded = false;
    req.on('data', (chunk) => {
      data += chunk.toString();
      if (data.length > 32_768) {
        exceeded = true;
        resolve(null);
      }
    });
    req.on('end', () => {
      if (exceeded || !data.trim()) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}

/**
 * Vercel Serverless Function endpoint: POST /api/chat
 * Enforces POST-only routing, rate limits, request validation, grounded deterministic pre-filtering,
 * prompt-injection safeguards, and server-side Groq structured-output completion.
 */
export function createChatHandler(deps = {}) {
  const completionFn = deps.requestCompletion ?? requestConciergeCompletion;
  const rateLimitFn = deps.checkRateLimit ?? checkRateLimit;

  return async function chatHandler(req, res) {
    if (req.method !== 'POST') {
      sendJson(
        res,
        405,
        { ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Method not allowed.' },
        { Allow: 'POST' },
      );
      return;
    }

    const rateResult = await rateLimitFn(req);
    const rateHeaders = {
      'X-RateLimit-Limit': rateResult.limit,
      'X-RateLimit-Remaining': rateResult.remaining,
    };

    if (!rateResult.allowed) {
      sendJson(
        res,
        429,
        {
          ok: false,
          code: 'RATE_LIMITED',
          error: UNAVAILABLE_MESSAGE,
        },
        {
          ...rateHeaders,
          'Retry-After': rateResult.retryAfterSeconds,
        },
      );
      return;
    }

    const rawBody = await readJsonBody(req);
    const validation = validateChatRequestBody(rawBody);
    if (!validation.ok) {
      sendJson(
        res,
        validation.status,
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          error: validation.error,
        },
        rateHeaders,
      );
      return;
    }

    // Refuse explicit instruction-override / prompt-leak probes safely without invoking upstream tokens
    if (validation.promptInjectionDetected) {
      sendJson(
        res,
        200,
        {
          ok: true,
          reply:
            'I am KORA Concierge for Kora Alibaug—an illustrative private estate portfolio demonstration. I can share verified estate specifications, compare our three courtyard villa typologies, or guide you toward a private viewing.',
          residenceIds: [],
          actions: ['REQUEST_VIEWING'],
          grounded: true,
        },
        rateHeaders,
      );
      return;
    }

    const deterministicBriefing = recommendResidencesFromQuery(
      validation.message,
      validation.history,
    );

    try {
      const result = await completionFn({
        message: validation.message,
        history: validation.history,
        deterministicBriefing,
      });

      sendJson(
        res,
        200,
        {
          ok: true,
          reply: result.reply,
          residenceIds: result.residenceIds,
          actions: result.actions,
          grounded: true,
        },
        rateHeaders,
      );
    } catch (err) {
      const status = err instanceof ConciergeProviderError ? err.status : 503;
      const code = err instanceof ConciergeProviderError ? err.code : 'UNAVAILABLE';
      sendJson(
        res,
        status,
        {
          ok: false,
          code,
          error: UNAVAILABLE_MESSAGE,
        },
        rateHeaders,
      );
    }
  };
}

export default createChatHandler();
