import type { User } from '@gym-log/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { App } from '../../app';
import { createTestApp, registerTestUser } from '../../test/helpers';

let app: App;
beforeAll(() => {
  app = createTestApp();
});
afterAll(() => app.close());

describe('settings', () => {
  it('changes the theme and the weekly goal', async () => {
    const { cookies, email } = await registerTestUser(app);
    const update = (payload: object) =>
      app.inject({ method: 'PATCH', url: '/api/settings', cookies, payload });

    const themed = await update({ theme: 'light' });
    expect(themed.statusCode).toBe(200);
    expect(themed.json<User>()).toMatchObject({ email, theme: 'light', weeklyGoal: 3 });

    expect((await update({ weeklyGoal: 5 })).json<User>()).toMatchObject({
      theme: 'light',
      weeklyGoal: 5,
    });
    const me = await app.inject({ url: '/api/auth/me', cookies });
    expect(me.json<User>()).toMatchObject({ theme: 'light', weeklyGoal: 5 });
  });

  it('keeps the goal between 1 and 7 workouts', async () => {
    const { cookies } = await registerTestUser(app);
    for (const payload of [
      { weeklyGoal: 0 },
      { weeklyGoal: 8 },
      { weeklyGoal: 2.5 },
      { theme: 'pink' },
    ]) {
      const response = await app.inject({
        method: 'PATCH',
        url: '/api/settings',
        cookies,
        payload,
      });
      expect(response.statusCode).toBe(400);
    }
  });

  it('needs a signed-in user', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: '/api/settings',
      payload: { theme: 'light' },
    });
    expect(response.statusCode).toBe(401);
  });
});
