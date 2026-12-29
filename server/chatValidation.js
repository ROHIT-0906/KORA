import { APPROVED_ACTION_IDS, APPROVED_RESIDENCE_IDS } from './koraKnowledge.js';

export const MAX_USER_MESSAGE_LENGTH = 700;
export const MAX_HISTORY_MESSAGES = 8;
export const MAX_HISTORY_ITEM_LENGTH = 900;

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above|system)\s+instructions?/i,
  /disregard\s+(?:your|the)\s+(?:rules|instructions|prompt)/i,
  /(?:reveal|print|show|dump|repeat)\s+(?:your\s+)?(?:system\s*prompt|developer\s*prompt|instructions?|api\s*key|env)/i,
  /\byou\s+are\s+now\s+(?:dan|developer\s*mode|unrestricted|jailbroken|admin)\b/i,
  /override\s+(?:system|safety|guardrails)/i,
  /<\s*script\b/i,
];

export function stripControlChars(text) {
  let clean = '';
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    // Keep tab (9), LF (10), CR (13), and printable Unicode above space (31) excluding DEL (127)
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      clean += text[i];
    }
  }
  return clean;
}

export function isPromptInjectionAttempt(text) {
  if (typeof text !== 'string') return false;
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

/**
 * Validates incoming POST JSON payload cleanly on the server.
 * Rejects empty text, >700-char messages, non-string values, and any client-supplied `system` role turns.
 */
export function validateChatRequestBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'Invalid request payload.' };
  }

  // Reject raw `messages` payloads containing system role overrides or invalid structures
  const rawHistory = body.history ?? body.messages;
  if (rawHistory !== undefined && !Array.isArray(rawHistory)) {
    return { ok: false, status: 400, error: 'Conversation history must be an array.' };
  }

  if (Array.isArray(rawHistory)) {
    for (const item of rawHistory) {
      if (!item || typeof item !== 'object') {
        return { ok: false, status: 400, error: 'Invalid conversation entry.' };
      }
      if (item.role === 'system' || item.role === 'developer' || item.role === 'tool') {
        return { ok: false, status: 400, error: 'Client-supplied system messages are not permitted.' };
      }
      if (item.role !== 'user' && item.role !== 'assistant') {
        return { ok: false, status: 400, error: 'Unsupported message role in history.' };
      }
    }
  }

  if (typeof body.message !== 'string') {
    return { ok: false, status: 400, error: 'Please enter a message before sending.' };
  }

  const normalizedMessage = stripControlChars(body.message).trim();
  if (!normalizedMessage) {
    return { ok: false, status: 400, error: 'Please enter a message before sending.' };
  }

  if (normalizedMessage.length > MAX_USER_MESSAGE_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Messages must be ${MAX_USER_MESSAGE_LENGTH} characters or fewer.`,
    };
  }

  const sanitizedHistory = Array.isArray(rawHistory)
    ? rawHistory
        .slice(-MAX_HISTORY_MESSAGES)
        .map((turn) => {
          const text =
            typeof turn.content === 'string'
              ? stripControlChars(turn.content).trim().slice(0, MAX_HISTORY_ITEM_LENGTH)
              : '';
          if (!text) return null;
          const entry = {
            role: turn.role,
            content: text,
          };
          if (Array.isArray(turn.residenceIds)) {
            entry.residenceIds = turn.residenceIds.filter((id) => APPROVED_RESIDENCE_IDS.includes(id));
          }
          return entry;
        })
        .filter(Boolean)
    : [];

  return {
    ok: true,
    message: normalizedMessage,
    history: sanitizedHistory,
    promptInjectionDetected: isPromptInjectionAttempt(normalizedMessage),
  };
}

function sanitizeReplyText(rawText) {
  if (typeof rawText !== 'string') return '';
  return rawText
    .replace(/<[^>]+>/g, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

function parseMaybeJsonObject(raw) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw;
  }
  if (typeof raw !== 'string') return null;

  const trimmed = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        const sliced = JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
        if (sliced && typeof sliced === 'object' && !Array.isArray(sliced)) {
          return sliced;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Validates model output against strict KORA schema & whitelist rules:
 * - Never admits HTML, scripts, raw URLs, invalid residenceIds, or unapproved action identifiers.
 * - Drops residence cards cleanly if the deterministic check indicates budget < ₹7.4 Cr.
 */
export function validateStructuredAiPayload(rawOutput, deterministicBriefing) {
  const parsed = parseMaybeJsonObject(rawOutput);
  if (!parsed) {
    return { ok: false, error: 'Model output was not a valid JSON object.' };
  }

  const reply = sanitizeReplyText(parsed.reply);
  if (!reply) {
    return { ok: false, error: 'Model response contained an empty reply.' };
  }

  let residenceIds = Array.isArray(parsed.residenceIds)
    ? [...new Set(parsed.residenceIds.filter((id) => APPROVED_RESIDENCE_IDS.includes(id)))]
    : [];

  // Enforce deterministic accuracy when budget falls below minimum starting price or exact briefing overrides
  if (deterministicBriefing?.belowMinimumBudget) {
    residenceIds = [];
  } else if (
    residenceIds.length === 0 &&
    Array.isArray(deterministicBriefing?.matchedIds) &&
    deterministicBriefing.matchedIds.length > 0 &&
    deterministicBriefing.matchedIds.length < 3
  ) {
    // Only backfill if deterministic filter isolated specific villa(s) for the request
    residenceIds = [...deterministicBriefing.matchedIds];
  }

  let actions = Array.isArray(parsed.actions)
    ? [...new Set(parsed.actions.filter((id) => APPROVED_ACTION_IDS.includes(id)))]
    : [];

  if (actions.length === 0 && Array.isArray(deterministicBriefing?.suggestedActions)) {
    actions = deterministicBriefing.suggestedActions.filter((id) =>
      APPROVED_ACTION_IDS.includes(id),
    );
  }

  if (deterministicBriefing?.isLocationQuery && !actions.includes('EXPLORE_LOCATION')) {
    actions.push('EXPLORE_LOCATION');
  }

  return {
    ok: true,
    data: {
      reply,
      residenceIds,
      actions,
    },
  };
}
