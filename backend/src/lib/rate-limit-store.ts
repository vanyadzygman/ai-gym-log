import type { FastifyRateLimitStore } from '@fastify/rate-limit';
import type { PrismaClient } from './prisma';

interface Counter {
  current: number;
  /** Milliseconds until the count starts again. */
  ttl: number;
}

/**
 * Counts an attempt for the key in one statement, so instances running at the same time
 * never lose an attempt. An expired window starts again from one.
 */
export async function countAttempt(
  prisma: PrismaClient,
  key: string,
  windowMs: number,
): Promise<Counter> {
  const [row] = await prisma.$queryRaw<{ current: number; ttl: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, now() + make_interval(secs => ${windowMs / 1000}))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE
        WHEN "RateLimit"."resetAt" <= now() THEN EXCLUDED."resetAt"
        ELSE "RateLimit"."resetAt"
      END
    RETURNING "count" AS "current",
      ceil(extract(epoch FROM "resetAt" - now()) * 1000)::int AS "ttl"`;

  if (!row) throw new Error('Attempt was not counted');
  return row;
}

/** Old windows are not needed by anyone. Removed now and then, not on every attempt. */
const forgetOldAttempts = (prisma: PrismaClient) =>
  prisma.$executeRaw`DELETE FROM "RateLimit" WHERE "resetAt" < now() - interval '1 day'`;

/**
 * Store for @fastify/rate-limit that keeps counters in the database. The default store keeps them
 * in memory, and on Vercel every instance of the function would count on its own.
 */
export function databaseStore(prisma: PrismaClient) {
  return class DatabaseStore implements FastifyRateLimitStore {
    incr(
      key: string,
      callback: (error: Error | null, result?: Counter) => void,
      timeWindow: number,
    ) {
      countAttempt(prisma, key, timeWindow).then(
        (counter) => callback(null, counter),
        (error: Error) => callback(error),
      );
      if (Math.random() < 0.01) void forgetOldAttempts(prisma).catch(() => undefined);
    }

    child() {
      return this;
    }
  };
}
