const RATE_LIMIT = 20; // requests
const WINDOW_MS = 60_000; // per minute, per IP
const MAX_TRACKED_IPS = 1000;

const hits = new Map<string, { count: number; resetAt: number }>();

/** Removes expired entries so the map cannot grow without limit. */
function pruneExpired(now: number): void {
  for (const [key, entry] of hits) {
    if (entry.resetAt < now) hits.delete(key);
  }
}

/**
 * Fixed-window rate limiter kept in memory.
 * @param ip - Client address used as the key.
 * @param now - Current time in ms (injectable for testing).
 * @returns true when this request goes over the limit.
 */
export function isRateLimited(ip: string, now: number = Date.now()): boolean {
  if (hits.size > MAX_TRACKED_IPS) pruneExpired(now);

  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}
