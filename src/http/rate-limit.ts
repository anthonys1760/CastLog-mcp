export type RateDecision = { ok: true } | { ok: false; retryAfter: number };

export class MemoryRateLimiter {
  private readonly buckets = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  take(key: string, now = Date.now()): RateDecision {
    const fresh = (this.buckets.get(key) ?? []).filter((stamp) => now - stamp < this.windowMs);
    if (fresh.length >= this.limit) {
      const oldest = fresh[0] ?? now;
      this.buckets.set(key, fresh);
      return {
        ok: false,
        retryAfter: Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000)),
      };
    }
    fresh.push(now);
    this.buckets.set(key, fresh);
    return { ok: true };
  }
}

const DEFAULT_LIMIT = 20;

export function demoLimitPerMinute(): number {
  const raw = Number(process.env.DEMO_RATE_LIMIT_PER_MIN ?? DEFAULT_LIMIT);
  if (!Number.isInteger(raw) || raw < 1 || raw > 1000) return DEFAULT_LIMIT;
  return raw;
}

let memory: MemoryRateLimiter | undefined;
let upstash: { limit: (key: string) => Promise<{ success: boolean; reset: number }> } | undefined;
let upstashFailed = false;

function memoryLimiter(): MemoryRateLimiter {
  const limit = demoLimitPerMinute();
  if (!memory || memoryLimit !== limit) {
    memory = new MemoryRateLimiter(limit, 60_000);
    memoryLimit = limit;
  }
  return memory;
}

let memoryLimit = DEFAULT_LIMIT;

async function upstashLimiter(): Promise<typeof upstash> {
  if (upstashFailed) return undefined;
  if (upstash) return upstash;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return undefined;
  try {
    const { Ratelimit } = await import('@upstash/ratelimit');
    const { Redis } = await import('@upstash/redis');
    const limiter = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(demoLimitPerMinute(), '60 s'),
      prefix: 'castlog-mcp-demo',
    });
    upstash = limiter;
    return limiter;
  } catch {
    upstashFailed = true;
    process.stderr.write('upstash rate limit unavailable, using memory\n');
    return undefined;
  }
}

/** Per-IP limit. Uses Upstash when both env vars are set, otherwise memory. */
export async function takeDemoLimit(ip: string): Promise<RateDecision> {
  const remote = await upstashLimiter();
  if (remote) {
    try {
      const result = await remote.limit(ip);
      if (result.success) return { ok: true };
      return { ok: false, retryAfter: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)) };
    } catch {
      upstashFailed = true;
      upstash = undefined;
      process.stderr.write('upstash rate limit unavailable, using memory\n');
    }
  }
  return memoryLimiter().take(ip);
}
