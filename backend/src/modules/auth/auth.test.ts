import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { App } from '../../app';
import { createTestApp, registerTestUser, uniqueEmail } from '../../test/helpers';
import { starterProgram } from '../program/starter-program';

let app: App;

beforeAll(() => {
  app = createTestApp();
});
afterAll(() => app.close());

const post = (url: string, payload?: object, from: App = app) =>
  from.inject({ method: 'POST', url: `/api/auth/${url}`, payload });

describe('register', () => {
  it('creates a user with default settings and signs in', async () => {
    const email = uniqueEmail();
    const response = await post('register', { email, password: 'pass' });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      id: expect.any(String) as string,
      email,
      theme: 'dark',
      weeklyGoal: 3,
    });
    expect(response.cookies[0]).toMatchObject({
      name: 'session',
      httpOnly: true,
      sameSite: 'Lax',
      path: '/',
    });
  });

  it('gives the starter program in the right order', async () => {
    const { id } = await registerTestUser(app);
    const days = await app.prisma.workoutDay.findMany({
      where: { userId: id },
      orderBy: { position: 'asc' },
      include: { exercises: { orderBy: { position: 'asc' }, include: { exercise: true } } },
    });

    expect(
      days.map(({ name, exercises }) => [name, exercises.map(({ exercise }) => exercise.slug)]),
    ).toEqual(
      starterProgram.map(({ name, exercises }) => [name, exercises.map(({ slug }) => slug)]),
    );
  });

  it('stores only an argon2 hash of the password', async () => {
    const { id } = await registerTestUser(app);
    const user = await app.prisma.user.findUniqueOrThrow({ where: { id } });
    expect(user.passwordHash).toMatch(/^\$argon2id\$/);
  });

  it('treats emails with different letter case as the same one', async () => {
    const { email } = await registerTestUser(app);
    const response = await post('register', {
      email: ` ${email.toUpperCase()} `,
      password: 'pass',
    });
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ error: { code: 'EMAIL_TAKEN' } });
  });

  it.each([
    ['a short password', { email: 'a@example.com', password: '123' }],
    ['a broken email', { email: 'not-an-email', password: 'pass' }],
    ['a missing password', { email: 'a@example.com' }],
  ])('rejects %s', async (_name, payload) => {
    const response = await post('register', payload);
    expect(response.statusCode).toBe(400);
  });
});

describe('login', () => {
  it('signs in with the right password', async () => {
    const { id, email } = await registerTestUser(app);
    const response = await post('login', { email, password: 'pass' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id, email });
    expect(response.body).not.toContain('passwordHash');
    expect(response.cookies[0]?.name).toBe('session');
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const { email } = await registerTestUser(app);
    const wrongPassword = await post('login', { email, password: 'wrong' });
    const unknownEmail = await post('login', { email: uniqueEmail(), password: 'pass' });

    expect(wrongPassword.statusCode).toBe(401);
    expect(wrongPassword.cookies).toEqual([]);
    expect(unknownEmail.statusCode).toBe(401);
    expect(unknownEmail.json()).toEqual(wrongPassword.json());
  });

  describe('limit of attempts', () => {
    // Counters live in the shared test database, so every test comes from addresses of its own.
    const address = () => `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250)).join('.')}`;
    const login = (from: App, options: { remoteAddress?: string; forwardedFor?: string } = {}) =>
      from.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: uniqueEmail(), password: 'pass' },
        remoteAddress: options.remoteAddress ?? address(),
        headers: options.forwardedFor ? { 'x-forwarded-for': options.forwardedFor } : {},
      });

    it('blocks an address after too many attempts', async () => {
      const strict = createTestApp({ AUTH_ATTEMPTS_PER_MINUTE: 2 });
      const remoteAddress = address();

      expect((await login(strict, { remoteAddress })).statusCode).toBe(401);
      expect((await login(strict, { remoteAddress })).statusCode).toBe(401);
      const blocked = await login(strict, { remoteAddress });
      expect(blocked.statusCode).toBe(429);
      expect(blocked.json()).toMatchObject({ error: { code: 'TOO_MANY_REQUESTS' } });
      await strict.close();
    });

    it('counts attempts across instances of the server', async () => {
      const first = createTestApp({ AUTH_ATTEMPTS_PER_MINUTE: 1 });
      const second = createTestApp({ AUTH_ATTEMPTS_PER_MINUTE: 1 });
      const remoteAddress = address();

      expect((await login(first, { remoteAddress })).statusCode).toBe(401);
      expect((await login(second, { remoteAddress })).statusCode).toBe(429);
      await Promise.all([first.close(), second.close()]);
    });

    it('on Vercel counts the visitor from X-Forwarded-For', async () => {
      const vercel = createTestApp({ AUTH_ATTEMPTS_PER_MINUTE: 1, VERCEL: true });
      const proxy = address();
      const [visitor, another] = [address(), address()];

      expect(
        (await login(vercel, { remoteAddress: proxy, forwardedFor: visitor })).statusCode,
      ).toBe(401);
      expect(
        (await login(vercel, { remoteAddress: proxy, forwardedFor: another })).statusCode,
      ).toBe(401);
      expect(
        (await login(vercel, { remoteAddress: proxy, forwardedFor: visitor })).statusCode,
      ).toBe(429);
      await vercel.close();
    });

    it('elsewhere ignores X-Forwarded-For, which anyone can send', async () => {
      const local = createTestApp({ AUTH_ATTEMPTS_PER_MINUTE: 1 });
      const remoteAddress = address();

      await login(local, { remoteAddress, forwardedFor: randomUUID() });
      const forged = await login(local, { remoteAddress, forwardedFor: address() });
      expect(forged.statusCode).toBe(429);
      await local.close();
    });
  });
});

describe('session', () => {
  const me = (cookies?: Record<string, string>) => app.inject({ url: '/api/auth/me', cookies });

  it('returns the current user and extends the session', async () => {
    const { id, cookies } = await registerTestUser(app);
    const response = await me(cookies);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id });
    expect(response.cookies[0]?.maxAge).toBeGreaterThan(0);
  });

  it('rejects a missing and a forged cookie', async () => {
    expect((await me()).statusCode).toBe(401);
    const { cookies } = await registerTestUser(app);
    const forged = await me({ session: `${cookies.session.slice(0, -4)}AAAA` });
    expect(forged.statusCode).toBe(401);
    expect(forged.json()).toMatchObject({ error: { code: 'UNAUTHORIZED' } });
  });

  it('rejects the cookie of a deleted user', async () => {
    const { id, cookies } = await registerTestUser(app);
    await app.prisma.user.delete({ where: { id } });
    expect((await me(cookies)).statusCode).toBe(401);
  });

  it('clears the cookie on logout', async () => {
    const response = await post('logout');
    expect(response.statusCode).toBe(204);
    expect(response.cookies[0]).toMatchObject({ name: 'session', value: '' });
  });

  it('sends the cookie only over HTTPS in production', async () => {
    const production = createTestApp({ NODE_ENV: 'production' });
    const response = await post('register', { email: uniqueEmail(), password: 'pass' }, production);
    expect(response.cookies[0]).toMatchObject({ secure: true });
    await production.close();
  });
});
