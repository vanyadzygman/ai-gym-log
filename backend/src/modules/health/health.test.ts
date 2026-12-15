import { expect, it } from 'vitest';
import { createTestApp } from '../../test/helpers';

it('GET /api/health answers ok', async () => {
  const app = createTestApp();
  const response = await app.inject('/api/health');

  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({ status: 'ok' });
  await app.close();
});
