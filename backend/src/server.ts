import { buildApp } from './app';
import { loadEnv } from './config/env';

const env = loadEnv();

const app = buildApp({
  logger: {
    level: env.LOG_LEVEL,
    ...(env.NODE_ENV === 'development' && { transport: { target: 'pino-pretty' } }),
  },
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void app.close());
}

await app.listen({ host: env.HOST, port: env.PORT });
