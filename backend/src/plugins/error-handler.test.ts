import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import type { App } from '../app';
import { createTestApp } from '../test/helpers';

describe('error handler', () => {
  let app: App;

  beforeEach(() => {
    app = createTestApp();
    app.post(
      '/echo',
      { schema: { body: z.object({ name: z.string() }) } },
      (request) => request.body,
    );
    app.get('/crash', () => {
      throw new Error('secret details');
    });
    app.get(
      '/broken-response',
      { schema: { response: { 200: z.object({ id: z.number() }) } } },
      () => {
        return { id: 'not a number' } as unknown as { id: number };
      },
    );
  });

  afterEach(() => app.close());

  it('answers 404 for an unknown route', async () => {
    const response = await app.inject('/api/unknown');
    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({
      error: { code: 'NOT_FOUND', message: 'Такой страницы нет' },
    });
  });

  it('answers 400 when the body does not match the schema', async () => {
    const response = await app.inject({ method: 'POST', url: '/echo', payload: { name: 1 } });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('keeps the status of client errors raised by Fastify', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/echo',
      headers: { 'content-type': 'application/json' },
      payload: '{broken',
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: { message: 'Не удалось обработать запрос' } });
  });

  it.each(['/crash', '/broken-response'])('hides details of a server error in %s', async (url) => {
    const response = await app.inject(url);
    expect(response.statusCode).toBe(500);
    expect(response.json()).toMatchObject({ error: { code: 'INTERNAL_ERROR' } });
    expect(response.body).not.toContain('secret details');
  });
});
