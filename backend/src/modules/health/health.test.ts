import { expect, it } from 'vitest';
import { createTestApp } from '../../test/helpers';

it('GET /api/health answers ok', async () => {
  const app = createTestApp();
  const response = await app.inject('/api/health');

  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({ status: 'ok' });
  expect(response.headers['cache-control']).toBe('no-store');
  await app.close();
});
