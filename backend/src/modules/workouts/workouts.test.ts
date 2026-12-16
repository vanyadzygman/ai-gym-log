import type { Exercise, Workout, WorkoutDay } from '@gym-log/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { App } from '../../app';
import { createTestApp, registerTestUser } from '../../test/helpers';

let app: App;
beforeAll(() => {
  app = createTestApp();
});
afterAll(() => app.close());

type Body = Workout & {
  workout?: Workout | null;
  dayId?: string | null;
  lastDates?: Record<string, string>;
  error?: { code: string };
};

async function signIn() {
  const { cookies } = await registerTestUser(app);
  const call = async (
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: string,
    payload?: object,
  ) => {
    const response = await app.inject({ method, url: `/api${url}`, cookies, payload });
    return { status: response.statusCode, body: response.body ? response.json<Body>() : null };
  };
  const program = async () =>
    (await app.inject({ url: '/api/program', cookies })).json<WorkoutDay[]>();
  const days = await program();
  const start = async (dayId = days[0]!.id, date = '2026-12-17') => {
    const response = await call('POST', '/workouts', { dayId, date });
    return response.body!;
  };
  return { call, program, days, start };
}

describe('starting a workout', () => {
  it('suggests the first day when nothing is done yet', async () => {
    const { call, days } = await signIn();
    const next = await call('GET', '/workouts/next');
    expect(next.body).toEqual({ dayId: days[0]!.id, lastDates: {} });
    expect((await call('GET', '/workouts/current')).body).toEqual({ workout: null });
  });

  it('copies the exercises of the day', async () => {
    const { call, days } = await signIn();
    const started = await call('POST', '/workouts', { dayId: days[0]!.id, date: '2026-12-17' });
    expect(started.status).toBe(201);

    const workout = started.body!;
    expect(workout).toMatchObject({ dayName: 'Понедельник', date: '2026-12-17', finishedAt: null });
    expect(workout.exercises).toHaveLength(days[0]!.exercises.length);
    expect(workout.exercises[0]).toMatchObject({
      name: 'Жим штанги лёжа',
      hint: '4 × 6–8',
      restSeconds: 150,
      status: 'pending',
      weightKg: null,
      lastWeightKg: null,
      replacedName: null,
    });

    const current = await call('GET', '/workouts/current');
    expect(current.body?.workout?.id).toBe(workout.id);
  });

  it('keeps the workout when the program changes', async () => {
    const { call, days, start } = await signIn();
    const workout = await start();
    await call('PATCH', `/program/days/${days[0]!.id}`, { name: 'Грудь' });
    await call('DELETE', `/program/exercises/${days[0]!.exercises[0]!.id}`);

    const current = (await call('GET', '/workouts/current')).body?.workout;
    expect(current?.dayName).toBe('Понедельник');
    expect(current?.exercises).toHaveLength(workout.exercises.length);
  });

  it('allows one workout in progress at a time', async () => {
    const { call, days, start } = await signIn();
    await start();
    const second = await call('POST', '/workouts', { dayId: days[1]!.id, date: '2026-12-17' });
    expect(second.status).toBe(409);
    expect(second.body?.error?.code).toBe('WORKOUT_IN_PROGRESS');
  });

  it('does not start an empty day', async () => {
    const { call, program } = await signIn();
    await call('POST', '/program/days');
    const empty = (await program()).at(-1)!;
    const started = await call('POST', '/workouts', { dayId: empty.id, date: '2026-12-17' });
    expect(started.status).toBe(409);
    expect(started.body?.error?.code).toBe('DAY_EMPTY');
  });

  it('checks the date', async () => {
    const { call, days } = await signIn();
    const started = await call('POST', '/workouts', { dayId: days[0]!.id, date: '17.12.2026' });
    expect(started.status).toBe(400);
  });
});

describe('during a workout', () => {
  it('marks exercises and saves the weight', async () => {
    const { call, start } = await signIn();
    const { exercises } = await start();

    const done = await call('PATCH', `/workouts/exercises/${exercises[0]!.id}`, {
      status: 'done',
      weightKg: 62.555,
    });
    expect(done.body?.exercises[0]).toMatchObject({ status: 'done', weightKg: 62.56 });

    const skipped = await call('PATCH', `/workouts/exercises/${exercises[1]!.id}`, {
      status: 'skipped',
    });
    expect(skipped.body?.exercises.map(({ status }) => status).slice(0, 3)).toEqual([
      'done',
      'skipped',
      'pending',
    ]);

    const cleared = await call('PATCH', `/workouts/exercises/${exercises[0]!.id}`, {
      weightKg: null,
    });
    expect(cleared.body?.exercises[0]).toMatchObject({ status: 'done', weightKg: null });

    const negative = await call('PATCH', `/workouts/exercises/${exercises[0]!.id}`, {
      weightKg: -5,
    });
    expect(negative.status).toBe(400);
  });

  it('replaces an exercise for this workout only', async () => {
    const { call, start, program } = await signIn();
    const { exercises } = await start();
    const library = (await call('GET', '/exercises')).body as unknown as Exercise[];
    const press = library.find(({ slug }) => slug === 'dumbbell-bench-press')!;
    const planned = exercises[0]!;

    await call('PATCH', `/workouts/exercises/${planned.id}`, { weightKg: 80 });
    const replaced = await call('POST', `/workouts/exercises/${planned.id}/replace`, {
      exerciseId: press.id,
    });
    expect(replaced.body?.exercises[0]).toMatchObject({
      name: press.name,
      replacedName: 'Жим штанги лёжа',
      weightKg: null,
      hint: planned.hint,
    });
    expect((await program())[0]!.exercises[0]!.exercise.name).toBe('Жим штанги лёжа');

    const back = await call('POST', `/workouts/exercises/${planned.id}/replace`, {
      exerciseId: planned.exercise.id,
    });
    expect(back.body?.exercises[0]).toMatchObject({
      name: 'Жим штанги лёжа',
      replacedName: null,
    });
  });

  it('saves a note', async () => {
    const { call, start } = await signIn();
    const workout = await start();
    const noted = await call('PATCH', `/workouts/${workout.id}`, { note: '  Спал плохо ' });
    expect(noted.body?.note).toBe('Спал плохо');
    const cleared = await call('PATCH', `/workouts/${workout.id}`, { note: '' });
    expect(cleared.body?.note).toBeNull();
  });

  it('cancels a workout', async () => {
    const { call, start } = await signIn();
    const workout = await start();
    expect((await call('DELETE', `/workouts/${workout.id}`)).status).toBe(204);
    expect((await call('GET', '/workouts/current')).body).toEqual({ workout: null });
  });
});

describe('finishing a workout', () => {
  it('saves the date and moves on to the next day', async () => {
    const { call, days, start } = await signIn();
    const workout = await start(days[0]!.id, '2026-12-17');

    const finished = await call('POST', `/workouts/${workout.id}/finish`, { date: '2026-12-18' });
    expect(finished.body?.date).toBe('2026-12-18');
    expect(finished.body?.finishedAt).not.toBeNull();

    expect((await call('GET', '/workouts/current')).body).toEqual({ workout: null });
    expect((await call('GET', '/workouts/next')).body).toEqual({
      dayId: days[1]!.id,
      lastDates: { [days[0]!.id]: '2026-12-18' },
    });
  });

  it('goes back to the first day after the last one', async () => {
    const { call, days, start } = await signIn();
    const workout = await start(days.at(-1)!.id);
    await call('POST', `/workouts/${workout.id}/finish`, { date: '2026-12-17' });
    expect((await call('GET', '/workouts/next')).body?.dayId).toBe(days[0]!.id);
  });

  it('shows the weight of the last time', async () => {
    const { call, days, start } = await signIn();
    const first = await start(days[0]!.id, '2026-12-10');
    await call('PATCH', `/workouts/exercises/${first.exercises[0]!.id}`, { weightKg: 60 });
    await call('POST', `/workouts/${first.id}/finish`, { date: '2026-12-10' });

    const second = await start(days[0]!.id, '2026-12-17');
    await call('PATCH', `/workouts/exercises/${second.exercises[0]!.id}`, { weightKg: 65 });
    await call('POST', `/workouts/${second.id}/finish`, { date: '2026-12-17' });

    const third = await start(days[0]!.id, '2026-12-24');
    expect(third.exercises[0]).toMatchObject({ weightKg: null, lastWeightKg: 65 });
    expect(third.exercises[1]?.lastWeightKg).toBeNull();
  });
});

describe('another user', () => {
  it('cannot see or change the workout', async () => {
    const owner = await signIn();
    const workout = await owner.start();
    const stranger = await signIn();

    const marked = await stranger.call('PATCH', `/workouts/exercises/${workout.exercises[0]!.id}`, {
      status: 'done',
    });
    expect(marked.status).toBe(404);
    expect(
      (await stranger.call('POST', `/workouts/${workout.id}/finish`, { date: '2026-12-17' }))
        .status,
    ).toBe(404);
    expect((await stranger.call('DELETE', `/workouts/${workout.id}`)).status).toBe(404);
    expect((await stranger.call('GET', '/workouts/current')).body).toEqual({ workout: null });

    const started = await stranger.call('POST', '/workouts', {
      dayId: owner.days[0]!.id,
      date: '2026-12-17',
    });
    expect(started.status).toBe(404);
  });
});
