import { execSync } from 'node:child_process';
import type { TestProject } from 'vitest/node';
import { createPrisma } from '../lib/prisma';
import { seedLibrary } from '../modules/exercises/seed-library';

/** Creates the test database if needed, applies migrations and fills the exercise library. */
export default async function setup({ config }: TestProject) {
  const url = config.env.DATABASE_URL as string;

  try {
    execSync('pnpm exec prisma migrate deploy', {
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'pipe',
    });
  } catch (error) {
    const output = (error as { stderr?: Buffer }).stderr?.toString() ?? String(error);
    throw new Error(
      `Test database is not ready. Start it: docker compose up -d --wait postgres\n${output}`,
      { cause: error },
    );
  }

  const prisma = createPrisma(url);
  await seedLibrary(prisma);
  await prisma.$disconnect();
}
