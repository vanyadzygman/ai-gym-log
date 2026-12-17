import type { Stats, WorkoutDay } from '@gym-log/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { App } from '../../app';
import { createTestApp, registerTestUser } from '../../test/helpers';

let app: App;
beforeAll(() => {
  app = createTestApp();
});
afterAll(() => app.close());

async function signIn() {
  const { cookies } = await registerTestUser(app);
  const [day] = (await app.inject({ url: '/api/program', cookies })).json<WorkoutDay[]>();

  const finishOn = async (date: string) => {
    const started = await app.inject({
      method: 'POST',
      url: '/api/workouts',
      cookies,
      payload: { dayId: day!.id, date },
    });
    const { id } = started.json<{ id: string }>();
    await app.inject({
      method: 'POST',
      url: `/api/workouts/${id}/finish`,
      cookies,
      payload: { date },
    });
    return id;
  };
  const stats = (date: string) => app.inject({ url: `/api/stats?date=${date}`, cookies });
  const setGoal = (weeklyGoal: number) =>
    app.inject({ method: 'PATCH', url: '/api/settings', cookies, payload: { weeklyGoal } });

  return { cookies, finishOn, stats, setGoal };
}

describe('stats', () => {
  it('starts empty with the default goal', async () => {
    const { stats } = await signIn();
    const response = await stats('2026-12-18');
    expect(response.statusCode).toBe(200);
    expect(response.json<Stats>()).toMatchObject({ month: 0, total: 0, streak: 0, weeklyGoal: 3 });
  });

  it('counts finished workouts by the date of the phone', async () => {
    const { cookies, finishOn, stats } = await signIn();
    for (const date of ['2026-11-30', '2026-12-02', '2026-12-04', '2026-12-07', '2026-12-09']) {
      await finishOn(date);
    }
    // A workout in progress is not counted.
    const [day] = (await app.inject({ url: '/api/program', cookies })).json<WorkoutDay[]>();
    await app.inject({
      method: 'POST',
      url: '/api/workouts',
      cookies,
      payload: { dayId: day!.id, date: '2026-12-11' },
    });

    const body = (await stats('2026-12-11')).json<Stats>();
    expect(body).toMatchObject({ month: 4, total: 5, streak: 1 });
    expect(body.weeks.at(-1)).toEqual({ start: '2026-12-07', count: 2 });
    expect(body.weeks.at(-2)).toEqual({ start: '2026-11-30', count: 3 });
  });

  it('counts the streak by the goal from the settings', async () => {
    const { finishOn, stats, setGoal } = await signIn();
    for (const date of ['2026-11-30', '2026-12-02', '2026-12-07', '2026-12-09']) {
      await finishOn(date);
    }
    expect((await stats('2026-12-14')).json<Stats>().streak).toBe(0);

    await setGoal(2);
    expect((await stats('2026-12-14')).json<Stats>()).toMatchObject({ streak: 2, weeklyGoal: 2 });
  });

  it('needs a date', async () => {
    const { stats } = await signIn();
    expect((await stats('today')).statusCode).toBe(400);
  });
});
