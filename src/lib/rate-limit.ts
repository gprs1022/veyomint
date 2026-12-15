import { RateLimitedError } from "@/lib/http";

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
const MAX_BUCKETS = 10_000;

export interface RateLimitOptions {
  key: string;
  limit: number;
  windowMs: number;
  now?: number;
}

/**
 * In-memory sliding-window rate limiter for single-instance/Node runtimes.
 * Throws RateLimitedError when attempts exceed `limit` inside `windowMs`.
 */
export function enforceRateLimit(options: RateLimitOptions): {
  remaining: number;
  resetAfterSeconds: number;
} {
  const now = options.now ?? Date.now();
  const cutoff = now - options.windowMs;

  if (buckets.size > MAX_BUCKETS) {
    for (const [k, entry] of buckets.entries()) {
      if (entry.timestamps.every((ts) => ts <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  const entry = buckets.get(options.key) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((ts) => ts > cutoff);

  if (recent.length >= options.limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
    buckets.set(options.key, { timestamps: recent });
    throw new RateLimitedError(
      "Too many requests. Please wait before trying again.",
      retryAfterSeconds,
    );
  }

  recent.push(now);
  buckets.set(options.key, { timestamps: recent });

  return {
    remaining: Math.max(0, options.limit - recent.length),
    resetAfterSeconds: Math.ceil(options.windowMs / 1000),
  };
}

export function resetRateLimitBuckets() {
  buckets.clear();
}
