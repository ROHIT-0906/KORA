import crypto from 'node:crypto';

const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_REQUESTS = 14;
const MAX_LOCAL_KEYS = 2000;

const localBuckets = new Map();

function hashClientKey(rawIp = 'unknown') {
  return crypto.createHash('sha256').update(String(rawIp)).digest('hex').slice(0, 16);
}

export function extractClientIdentifier(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  const realIp = req?.headers?.['x-real-ip'];
  const raw =
    (typeof forwarded === 'string' && forwarded.split(',')[0]?.trim()) ||
    (Array.isArray(forwarded) && forwarded[0]?.trim()) ||
    (typeof realIp === 'string' && realIp.trim()) ||
    req?.socket?.remoteAddress ||
    'local-anonymous';

  return hashClientKey(raw);
}

export function clearLocalRateLimitStore() {
  localBuckets.clear();
}

/**
 * Best-effort warm-instance fixed-window limiter.
 * Note: Standalone in-memory Maps do not synchronize across isolated serverless cold starts
 * or concurrent Vercel Lambda instances; configure Upstash Redis or Vercel Firewall/WAF for
 * globally distributed production rate enforcement.
 */
function checkLocalInstanceLimit(keyHash, limit, windowMs, now = Date.now()) {
  if (localBuckets.size > MAX_LOCAL_KEYS) {
    for (const [k, bucket] of localBuckets.entries()) {
      if (bucket.resetAt <= now) {
        localBuckets.delete(k);
      }
    }
    if (localBuckets.size > MAX_LOCAL_KEYS) {
      localBuckets.clear();
    }
  }

  let entry = localBuckets.get(keyHash);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    localBuckets.set(keyHash, entry);
  }

  entry.count += 1;
  const remaining = Math.max(0, limit - entry.count);
  const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

  return {
    allowed: entry.count <= limit,
    limit,
    remaining,
    retryAfterSeconds: resetSeconds,
    mode: 'local-instance',
  };
}

async function checkUpstashDistributedLimit(keyHash, limit, windowMs) {
  const baseUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!baseUrl || !token) return null;

  const redisKey = `kora:rl:${keyHash}`;
  const endpoint = `${baseUrl.replace(/\/+$/, '')}/pipeline`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([
      ['INCR', redisKey],
      ['PEXPIRE', redisKey, windowMs, 'NX'],
      ['PTTL', redisKey],
    ]),
  });

  if (!response.ok) {
    return null;
  }

  const results = await response.json();
  const count = Number(results?.[0]?.result ?? 1);
  const ttlMs = Math.max(1000, Number(results?.[2]?.result ?? windowMs));

  return {
    allowed: count <= limit,
    limit,
    remaining: Math.max(0, limit - count),
    retryAfterSeconds: Math.max(1, Math.ceil(ttlMs / 1000)),
    mode: 'upstash-redis',
  };
}

export async function checkRateLimit(
  req,
  { limit = DEFAULT_MAX_REQUESTS, windowMs = DEFAULT_WINDOW_MS, forceLocalKey = null } = {},
) {
  const keyHash = forceLocalKey ?? extractClientIdentifier(req);

  try {
    const distributed = await checkUpstashDistributedLimit(keyHash, limit, windowMs);
    if (distributed) return distributed;
  } catch {
    // Graceful fallback to warm-instance limiter if Redis REST fails transiently
  }

  return checkLocalInstanceLimit(keyHash, limit, windowMs);
}
