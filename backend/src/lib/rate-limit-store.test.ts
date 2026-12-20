import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { loadEnv } from '../config/env';
import { createPrisma } from './prisma';
import { countAttempt } from './rate-limit-store';

const prisma = createPrisma(loadEnv().DATABASE_URL);
afterAll(() => prisma.$disconnect());

const MINUTE = 60_000;

describe('countAttempt', () => {
  it('counts attempts and tells when the window ends', async () => {
    const key = randomUUID();

    expect((await countAttempt(prisma, key, MINUTE)).current).toBe(1);
    const second = await countAttempt(prisma, key, MINUTE);
    expect(second.current).toBe(2);
    expect(second.ttl).toBeGreaterThan(MINUTE - 5_000);
    expect(second.ttl).toBeLessThanOrEqual(MINUTE);
  });

  it('starts from one when the window is over', async () => {
    const key = randomUUID();
    await countAttempt(prisma, key, 50);
    await countAttempt(prisma, key, 50);
    await new Promise((resolve) => setTimeout(resolve, 150));

    expect((await countAttempt(prisma, key, 50)).current).toBe(1);
  });

  it('loses no attempt made at the same time', async () => {
    const key = randomUUID();
    await Promise.all(Array.from({ length: 20 }, () => countAttempt(prisma, key, MINUTE)));

    expect((await countAttempt(prisma, key, MINUTE)).current).toBe(21);
  });
});
