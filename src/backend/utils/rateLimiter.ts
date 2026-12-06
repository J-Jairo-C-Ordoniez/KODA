type RateLimitEntry = {
  count: number;
  resetAt: number;
};

export type RateLimitOptions = {
  maxAttempts: number;
  windowMs: number;
};

const store = new Map<string, RateLimitEntry>();

function pruneExpired(now: number): void {
  if (store.size < 500) return;
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}

export function checkRateLimit(key: string, options: RateLimitOptions): {
  allowed: boolean;
  remaining: number;
  resetAt: number;
} {
  const now = Date.now();
  pruneExpired(now);

  const entry = store.get(key);
  if (!entry || entry.resetAt <= now) {
    const resetAt = now + options.windowMs;
    return {
      allowed: true,
      remaining: options.maxAttempts,
      resetAt,
    };
  }

  const remaining = Math.max(options.maxAttempts - entry.count, 0);
  return {
    allowed: entry.count < options.maxAttempts,
    remaining,
    resetAt: entry.resetAt,
  };
}

export function consumeRateLimit(key: string, options: RateLimitOptions): {
  allowed: boolean;
  remaining: number;
  resetAt: number;
} {
  const now = Date.now();
  pruneExpired(now);

  const current = store.get(key);
  if (!current || current.resetAt <= now) {
    const next: RateLimitEntry = { count: 1, resetAt: now + options.windowMs };
    store.set(key, next);
    return {
      allowed: options.maxAttempts > 1,
      remaining: Math.max(options.maxAttempts - 1, 0),
      resetAt: next.resetAt,
    };
  }

  current.count += 1;
  store.set(key, current);

  return {
    allowed: current.count <= options.maxAttempts,
    remaining: Math.max(options.maxAttempts - current.count, 0),
    resetAt: current.resetAt,
  };
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}
