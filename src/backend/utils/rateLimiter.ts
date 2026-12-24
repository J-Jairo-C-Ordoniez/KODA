import prisma from "@/infrastructure/db/client";

export type RateLimitOptions = {
  maxAttempts: number;
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

const MAX_KEY_LENGTH = 255;

function normalizeKey(key: string): string {
  const trimmed = key.trim();
  return trimmed.length > MAX_KEY_LENGTH ? trimmed.slice(0, MAX_KEY_LENGTH) : trimmed;
}

function maybePruneExpired(now: Date): void {
  if (Math.random() > 0.02) return;
  void prisma.rateLimit
    .deleteMany({
      where: {
        resetAt: { lte: now },
      },
    })
    .catch((err) => {
      console.warn("[RATE_LIMIT_PRUNE_ERROR]", err);
    });
}

export async function checkRateLimit(
  key: string,
  options: RateLimitOptions
): Promise<RateLimitResult> {
  const safeKey = normalizeKey(key);
  const now = new Date();
  const nowMs = now.getTime();

  const entry = await prisma.rateLimit.findUnique({
    where: { key: safeKey },
    select: { count: true, resetAt: true },
  });

  if (!entry || entry.resetAt.getTime() <= nowMs) {
    return {
      allowed: options.maxAttempts >= 1,
      remaining: Math.max(options.maxAttempts, 0),
      resetAt: nowMs + options.windowMs,
    };
  }

  return {
    allowed: entry.count < options.maxAttempts,
    remaining: Math.max(options.maxAttempts - entry.count, 0),
    resetAt: entry.resetAt.getTime(),
  };
}

export async function consumeRateLimit(
  key: string,
  options: RateLimitOptions
): Promise<RateLimitResult> {
  const safeKey = normalizeKey(key);
  const now = new Date();
  const nextResetAt = new Date(now.getTime() + options.windowMs);

  const rows = await prisma.$queryRaw<Array<{ count: number; resetAt: Date }>>`
    INSERT INTO "rate_limits" ("key", "count", "resetAt", "updatedAt")
    VALUES (${safeKey}, 1, ${nextResetAt}, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "rate_limits"."resetAt" <= ${now} THEN 1
        ELSE "rate_limits"."count" + 1
      END,
      "resetAt" = CASE
        WHEN "rate_limits"."resetAt" <= ${now} THEN ${nextResetAt}
        ELSE "rate_limits"."resetAt"
      END,
      "updatedAt" = ${now}
    RETURNING "count", "resetAt"
  `;

  maybePruneExpired(now);

  const row = rows[0];
  const count = Number(row?.count ?? 1);
  const resetAtMs = row?.resetAt instanceof Date ? row.resetAt.getTime() : nextResetAt.getTime();

  return {
    allowed: count <= options.maxAttempts,
    remaining: Math.max(options.maxAttempts - count, 0),
    resetAt: resetAtMs,
  };
}

export async function resetRateLimit(key: string): Promise<void> {
  const safeKey = normalizeKey(key);
  await prisma.rateLimit.deleteMany({
    where: { key: safeKey },
  });
}
