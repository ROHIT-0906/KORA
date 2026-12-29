import Groq from 'groq-sdk';
import { buildConciergeSystemPrompt } from './conciergePrompt.js';
import { APPROVED_ACTION_IDS, APPROVED_RESIDENCE_IDS } from './koraKnowledge.js';
import { validateStructuredAiPayload } from './chatValidation.js';

export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-20b';
export const DEFAULT_MAX_COMPLETION_TOKENS = 1200;
export const DEFAULT_TIMEOUT_MS = 16_000;

export const CONCIERGE_RESPONSE_SCHEMA = {
  name: 'kora_concierge_response',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      reply: {
        type: 'string',
        description:
          'Plain text architectural concierge response matching the visitor language (40-100 words unless comparing villas).',
      },
      residenceIds: {
        type: 'array',
        description:
          'Only residence IDs directly relevant to the answer; empty array if none fit (such as budgets below ₹7.4 Cr).',
        items: {
          type: 'string',
          enum: APPROVED_RESIDENCE_IDS,
        },
      },
      actions: {
        type: 'array',
        description: 'Approved navigation/specification actions relevant to this response.',
        items: {
          type: 'string',
          enum: APPROVED_ACTION_IDS,
        },
      },
    },
    required: ['reply', 'residenceIds', 'actions'],
    additionalProperties: false,
  },
};

export class ConciergeProviderError extends Error {
  constructor(code, status, userSafeMessage) {
    super(userSafeMessage);
    this.name = 'ConciergeProviderError';
    this.code = code;
    this.status = status;
  }
}

function resolveModelConfig(overrideModel) {
  const configured =
    (typeof overrideModel === 'string' && overrideModel.trim()) ||
    (typeof process !== 'undefined' && process.env?.GROQ_MODEL?.trim()) ||
    DEFAULT_GROQ_MODEL;
  return configured;
}

function resolveApiKey(overrideKey) {
  const key =
    (typeof overrideKey === 'string' && overrideKey.trim()) ||
    (typeof process !== 'undefined' && process.env?.GROQ_API_KEY?.trim()) ||
    '';
  return key;
}

function buildMessagesForGroq(message, history, deterministicBriefing) {
  const systemPrompt = buildConciergeSystemPrompt();
  const groundingContext = [
    'GROUNDING NOTES FOR CURRENT TURN (do not repeat verbatim as JSON headings):',
    `- Detected language hint: ${deterministicBriefing?.languageHint || 'en'} (match the visitor's language naturally)`,
    `- ${deterministicBriefing?.summaryNote || ''}`,
  ].join('\n');

  const priorTurns = (Array.isArray(history) ? history : []).map((turn) => ({
    role: turn.role === 'assistant' ? 'assistant' : 'user',
    content: turn.content,
  }));

  return [
    { role: 'system', content: `${systemPrompt}\n\n${groundingContext}` },
    ...priorTurns,
    { role: 'user', content: message },
  ];
}

function supportsStrictJsonSchema(modelId) {
  return /^(?:openai\/gpt-oss-(?:20b|120b)|meta-llama\/llama-4-(?:scout|maverick).*)$/i.test(
    modelId,
  );
}

function isGptOssReasoningModel(modelId) {
  return /^openai\/gpt-oss-(?:20b|120b)$/i.test(modelId);
}

/**
 * Invokes Groq's Chat Completions API via official `groq-sdk` cleanly server-side.
 * Never logs credentials or passes raw upstream error internals back to the browser.
 */
export async function requestConciergeCompletion({
  message,
  history = [],
  deterministicBriefing = null,
  apiKey: overrideApiKey,
  model: overrideModel,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  clientFactory = null,
} = {}) {
  const apiKey = resolveApiKey(overrideApiKey);
  if (!apiKey) {
    throw new ConciergeProviderError('CONFIG_MISSING', 503, 'AI concierge service unavailable.');
  }

  const model = resolveModelConfig(overrideModel);
  const client =
    typeof clientFactory === 'function'
      ? clientFactory({ apiKey })
      : new Groq({ apiKey, maxRetries: 1 });

  const messages = buildMessagesForGroq(message, history, deterministicBriefing);
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  const responseFormat = supportsStrictJsonSchema(model)
    ? { type: 'json_schema', json_schema: CONCIERGE_RESPONSE_SCHEMA }
    : { type: 'json_object' };

  const createParams = (format) => {
    const payload = {
      model,
      messages,
      temperature: 0.35,
      max_completion_tokens: DEFAULT_MAX_COMPLETION_TOKENS,
      response_format: format,
    };
    if (isGptOssReasoningModel(model)) {
      payload.reasoning_effort = 'low';
    }
    return payload;
  };

  try {
    let completion;
    try {
      completion = await client.chat.completions.create(createParams(responseFormat), {
        signal: controller.signal,
      });
    } catch (innerErr) {
      const innerStatus = Number(innerErr?.status ?? innerErr?.statusCode ?? 0);
      if (
        innerStatus === 400 &&
        responseFormat.type === 'json_schema' &&
        /response_format|json_schema/i.test(String(innerErr?.message || ''))
      ) {
        completion = await client.chat.completions.create(
          createParams({ type: 'json_object' }),
          { signal: controller.signal },
        );
      } else {
        throw innerErr;
      }
    }

    const rawContent = completion?.choices?.[0]?.message?.content;
    const validated = validateStructuredAiPayload(rawContent, deterministicBriefing);
    if (!validated.ok) {
      throw new ConciergeProviderError(
        'INVALID_OUTPUT',
        502,
        'AI response did not match approved structure.',
      );
    }

    return {
      ...validated.data,
      model,
    };
  } catch (err) {
    if (err instanceof ConciergeProviderError) {
      throw err;
    }
    if (err?.name === 'AbortError' || /abort|timed?\s*out/i.test(String(err?.message || ''))) {
      throw new ConciergeProviderError('TIMEOUT', 504, 'AI concierge request timed out.');
    }

    const status = Number(err?.status ?? err?.statusCode ?? 0);
    if (status === 401 || status === 403) {
      throw new ConciergeProviderError('AUTH_ERROR', 503, 'AI concierge authentication error.');
    }
    if (status === 429) {
      throw new ConciergeProviderError('RATE_LIMITED', 429, 'AI concierge rate limit reached.');
    }

    throw new ConciergeProviderError('PROVIDER_ERROR', 502, 'AI concierge temporarily unavailable.');
  } finally {
    clearTimeout(timerId);
  }
}
