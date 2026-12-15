export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  retryAfterMs: number;
}

export interface RateLimiterOptions {
  limit: number;
  windowMs: number;
  now?: () => number;
}

/**
 * In-memory sliding-window rate limiter.
 * Good for a single server instance. For multi-instance deployments,
 * move the same interface to Redis or a database-backed store.
 */
export class MemoryRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly now: () => number;

  constructor(options: RateLimiterOptions) {
    if (options.limit <= 0) throw new Error("Rate limit must be positive.");
    if (options.windowMs <= 0) throw new Error("Rate limit window must be positive.");
    this.limit = options.limit;
    this.windowMs = options.windowMs;
    this.now = options.now ?? (() => Date.now());
  }

  check(key: string): RateLimitResult {
    const now = this.now();
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((t) => t > cutoff);

    if (recent.length >= this.limit) {
      const oldest = recent[0] ?? now;
      this.hits.set(key, recent);
      return {
        allowed: false,
        remaining: 0,
        limit: this.limit,
        retryAfterMs: Math.max(0, oldest + this.windowMs - now),
      };
    }

    recent.push(now);
    this.hits.set(key, recent);
    this.prune(cutoff);
    return {
      allowed: true,
      remaining: this.limit - recent.length,
      limit: this.limit,
      retryAfterMs: 0,
    };
  }

  private prune(cutoff: number): void {
    if (this.hits.size < 1000) return;
    for (const [key, timestamps] of this.hits) {
      const recent = timestamps.filter((t) => t > cutoff);
      if (recent.length === 0) this.hits.delete(key);
      else this.hits.set(key, recent);
    }
  }
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
