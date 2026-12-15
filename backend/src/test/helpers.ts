import { randomUUID } from 'node:crypto';
import { buildApp, type App } from '../app';
import { loadEnv, type Env } from '../config/env';

export const createTestApp = (overrides: Partial<Env> = {}) =>
  buildApp({ ...loadEnv(), ...overrides });

/** Tests share one database, so every test works with its own users. */
export const uniqueEmail = () => `user-${randomUUID()}@example.com`;

/** Registers a user and returns the cookies that authorize requests. */
export async function registerTestUser(app: App, email = uniqueEmail()) {
  const response = await app.inject({
    method: 'POST',
    url: '/api/auth/register',
    payload: { email, password: 'pass' },
  });
  const session = response.cookies.find(({ name }) => name === 'session');
  if (response.statusCode !== 201 || !session) throw new Error(`Not registered: ${response.body}`);

  return { id: response.json<{ id: string }>().id, email, cookies: { session: session.value } };
}
