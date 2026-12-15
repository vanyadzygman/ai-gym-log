import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

export default defineConfig({
  test: {
    globalSetup: 'src/test/global-setup.ts',
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      JWT_SECRET: 'secret-for-tests-only-0123456789abcdef',
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ?? 'postgresql://gymlog:gymlog@127.0.0.1:5432/gymlog_test',
      // Tests sign in far more often than people do.
      AUTH_ATTEMPTS_PER_MINUTE: '100000',
    },
  },
});
