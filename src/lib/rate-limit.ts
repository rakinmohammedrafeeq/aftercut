/**
 * Lightweight best-effort in-memory request limiter for local/single-instance protection.
 * NOTE: Serverless platforms run multiple ephemeral instances, so this does NOT provide
 * global distributed rate limiting. Use Gemini project quotas for production limits.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 25;

export function checkBestEffortRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = buckets.get(clientKey);

  if (!entry || entry.resetAt <= now) {
    buckets.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  entry.count += 1;
  return true;
}

export function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "local";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}
