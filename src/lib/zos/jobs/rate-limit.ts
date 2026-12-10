import { zosQuery } from '../database/db';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, { count: number; resetAt: number }>();

function memoryLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: Math.max(0, limit - 1), resetAt, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  existing.count += 1;
  const allowed = existing.count <= limit;
  return {
    allowed,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

/**
 * Shared DB-backed fixed-window rate limit. Falls back to in-memory limit if DB is unavailable.
 * Fallback is intentionally fail-closed for auth-sensitive keys by default.
 */
export async function checkSharedRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  opts?: { failClosed?: boolean },
): Promise<RateLimitResult> {
  const failClosed = opts?.failClosed ?? true;
  const now = Date.now();
  const resetAt = new Date(now + windowMs);
  try {
    const res = await zosQuery<{ count: number; reset_at: Date }>(
      `INSERT INTO zos_rate_limits (key, count, window_started_at, reset_at)
       VALUES ($1, 1, now(), $2::timestamptz)
       ON CONFLICT (key) DO UPDATE
       SET count = CASE WHEN zos_rate_limits.reset_at <= now() THEN 1 ELSE zos_rate_limits.count + 1 END,
           window_started_at = CASE WHEN zos_rate_limits.reset_at <= now() THEN now() ELSE zos_rate_limits.window_started_at END,
           reset_at = CASE WHEN zos_rate_limits.reset_at <= now() THEN $2::timestamptz ELSE zos_rate_limits.reset_at END
       RETURNING count, reset_at`,
      [key, resetAt.toISOString()],
    );
    const row = res.rows[0] as { count: number; reset_at: Date } | undefined;
    if (!row) throw new Error('rate limit missing row');
    const rowReset = new Date(row.reset_at).getTime();
    const count = Number(row.count);
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      resetAt: rowReset,
      retryAfterSeconds: Math.max(1, Math.ceil((rowReset - now) / 1000)),
    };
  } catch {
    if (failClosed) {
      return { allowed: false, remaining: 0, resetAt: now + windowMs, retryAfterSeconds: Math.ceil(windowMs / 1000) };
    }
    return memoryLimit(key, limit, windowMs);
  }
}

export async function clearSharedRateLimit(key: string): Promise<void> {
  try { await zosQuery('DELETE FROM zos_rate_limits WHERE key=$1', [key]); } catch { /* ignore */ }
}
