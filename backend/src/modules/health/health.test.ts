import { expect, it } from 'vitest';
import { buildApp } from '../../app';

it('GET /api/health answers ok', async () => {
  const app = buildApp({ logger: false });
  const response = await app.inject('/api/health');

  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({ status: 'ok' });
  await app.close();
});
