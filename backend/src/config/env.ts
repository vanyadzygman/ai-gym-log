import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  /** Signs session cookies. */
  JWT_SECRET: z.string().min(32),
  /** Login and registration attempts allowed per minute from one address. */
  AUTH_ATTEMPTS_PER_MINUTE: z.coerce.number().int().min(1).default(10),
  /** Vercel sets VERCEL=1 for builds and functions. */
  VERCEL: z.stringbool().default(false),
});

export type Env = z.infer<typeof envSchema>;

/** Reads and checks environment variables. Throws a readable error naming every bad variable. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  // Functions on Vercel are production, even when nobody set NODE_ENV.
  const result = envSchema.safeParse({
    ...(source.VERCEL && { NODE_ENV: 'production' }),
    ...source,
  });
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
