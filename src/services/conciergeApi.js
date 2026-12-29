import { RESIDENCES } from '../data/residences.js';

export const RESIDENCE_LOOKUP = Object.fromEntries(
  RESIDENCES.map((villa) => [villa.id, villa]),
);

export const APPROVED_RESIDENCE_IDS = RESIDENCES.map((villa) => villa.id);

export const FALLBACK_UNAVAILABLE_TEXT =
  'AI assistance is temporarily unavailable. You can still explore the residences or request a private viewing.';

export const STARTER_QUESTIONS = [
  { label: 'Explore Residences', prompt: 'Explore Residences' },
  { label: 'Compare Villas', prompt: 'Compare Villas' },
  { label: 'Find My Villa', prompt: 'Find a villa within my budget' },
  { label: 'Location & Connectivity', prompt: 'How do I reach Kora?' },
  { label: 'Request Private Viewing', prompt: 'Request a private viewing' },
];

const CLIENT_TIMEOUT_MS = 18_000;

/**
 * Communicates strictly with KORA's own serverless endpoint (/api/chat).
 * Never sends credentials or stores PII; forwards abort signals for clean cancellation.
 */
export async function sendConciergeMessage({ message, history = [], signal } = {}) {
  const controller = new AbortController();
  let timedOut = false;

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', forwardAbort, { once: true });
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, CLIENT_TIMEOUT_MS);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, history }),
      signal: controller.signal,
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || !payload?.ok) {
      const error = new Error(payload?.error || FALLBACK_UNAVAILABLE_TEXT);
      error.code = payload?.code || (response.status === 429 ? 'RATE_LIMITED' : 'UNAVAILABLE');
      error.status = response.status;
      error.isValidation = response.status === 400;
      throw error;
    }

    return {
      reply: typeof payload.reply === 'string' ? payload.reply : '',
      residenceIds: Array.isArray(payload.residenceIds)
        ? payload.residenceIds.filter((id) => Boolean(RESIDENCE_LOOKUP[id]))
        : [],
      actions: Array.isArray(payload.actions) ? payload.actions : [],
    };
  } catch (err) {
    if (err?.name === 'AbortError' && !timedOut) {
      const aborted = new Error('Request cancelled.');
      aborted.code = 'ABORTED';
      aborted.isAborted = true;
      throw aborted;
    }
    if (timedOut || err?.name === 'AbortError') {
      const timeoutErr = new Error(FALLBACK_UNAVAILABLE_TEXT);
      timeoutErr.code = 'TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', forwardAbort);
  }
}

export function buildLocalCatalogueComparisonMessage() {
  const summary = RESIDENCES.map(
    (v) =>
      `${v.name} (${v.configuration}): ${v.plotArea} plot, ${v.builtUpArea} built-up area, ${v.indicativePrice} (${v.availability} illustrative).`,
  ).join(' ');

  return {
    id: `local-catalog-${Date.now()}`,
    role: 'assistant',
    isLocalFallback: true,
    content: `From the local Kora Alibaug estate catalogue (AI offline): ${summary} All prices and availability figures are illustrative.`,
    residenceIds: APPROVED_RESIDENCE_IDS,
    actions: ['VIEW_RESIDENCE', 'DOWNLOAD_SPECS', 'REQUEST_VIEWING'],
  };
}
