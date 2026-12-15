import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma does not read .env itself. In Docker and on Vercel variables are already set.
const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  // "prisma generate" does not need a database, so a missing address is not an error here.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
