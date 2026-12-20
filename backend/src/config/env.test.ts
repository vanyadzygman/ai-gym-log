import { describe, expect, it } from 'vitest';
import { loadEnv } from './env';

const required = {
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  JWT_SECRET: 'x'.repeat(32),
};

describe('loadEnv', () => {
  it('uses defaults for optional variables', () => {
    expect(loadEnv(required)).toEqual({
      ...required,
      NODE_ENV: 'development',
      HOST: '127.0.0.1',
      PORT: 3000,
      LOG_LEVEL: 'info',
      AUTH_ATTEMPTS_PER_MINUTE: 10,
      VERCEL: false,
    });
  });

  it('treats Vercel as production unless NODE_ENV says otherwise', () => {
    expect(loadEnv({ ...required, VERCEL: '1' })).toMatchObject({
      VERCEL: true,
      NODE_ENV: 'production',
    });
    expect(loadEnv({ ...required, VERCEL: '1', NODE_ENV: 'test' }).NODE_ENV).toBe('test');
  });

  it('converts the port to a number', () => {
    expect(loadEnv({ ...required, PORT: '8080' }).PORT).toBe(8080);
  });

  it.each([
    ['PORT', 'abc'],
    ['JWT_SECRET', 'short'],
    ['DATABASE_URL', 'mysql://localhost/db'],
  ])('names the variable that is wrong: %s', (name, value) => {
    expect(() => loadEnv({ ...required, [name]: value })).toThrow(name);
  });
});
