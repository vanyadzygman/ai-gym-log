import { MAX_DAYS, type Exercise, type WorkoutDay } from '@gym-log/shared';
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
  const call = async (
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    url: string,
    payload?: object,
  ) => {
    const response = await app.inject({ method, url: `/api${url}`, cookies, payload });
    return {
      status: response.statusCode,
      body: response.json<WorkoutDay[] & { error?: { code: string } }>(),
    };
  };
  const program = async () => (await call('GET', '/program')).body;
  return { call, program, cookies };
}

const names = (days: WorkoutDay[]) => days.map(({ name }) => name);

describe('days', () => {
  it('starts with the starter program', async () => {
    const { program } = await signIn();
    const days = await program();
    expect(names(days)).toEqual(['Понедельник', 'Среда', 'Пятница']);
    expect(days[0]?.exercises[0]).toMatchObject({ hint: '4 × 6–8', restSeconds: 150 });
    expect(days[0]?.exercises[0]?.exercise.slug).toBe('bench-press');
  });

  it('adds days with a free colour up to the limit', async () => {
    const { call } = await signIn();
    const added = await call('POST', '/program/days');
    expect(added.status).toBe(200);
    expect(added.body.at(-1)).toMatchObject({ name: 'День 4', color: 'coral', exercises: [] });

    for (let count = 5; count <= MAX_DAYS; count++) await call('POST', '/program/days');
    const over = await call('POST', '/program/days');
    expect(over.status).toBe(409);
    expect(over.body.error?.code).toBe('DAY_LIMIT');
  });

  it('renames a day and changes its colour and cover', async () => {
    const { call, program } = await signIn();
    const [first] = await program();
    const changed = await call('PATCH', `/program/days/${first!.id}`, {
      name: '  Грудь и спина ',
      color: 'sky',
      cover: 'cable',
    });
    expect(changed.body[0]).toMatchObject({ name: 'Грудь и спина', color: 'sky', cover: 'cable' });

    expect((await call('PATCH', `/program/days/${first!.id}`, { name: '' })).status).toBe(400);
    expect((await call('PATCH', `/program/days/${first!.id}`, { color: 'black' })).status).toBe(
      400,
    );
  });

  it('reorders days and rejects an outdated order', async () => {
    const { call, program } = await signIn();
    const ids = (await program()).map(({ id }) => id);

    const reordered = await call('PUT', '/program/order', { ids: [ids[2], ids[0], ids[1]] });
    expect(names(reordered.body)).toEqual(['Пятница', 'Понедельник', 'Среда']);

    const outdated = await call('PUT', '/program/order', { ids: [ids[0], ids[1]] });
    expect(outdated.status).toBe(409);
    expect(outdated.body.error?.code).toBe('ORDER_OUTDATED');
  });

  it('deletes a day but keeps at least one', async () => {
    const { call, program } = await signIn();
    const [first, second, third] = await program();

    expect(names((await call('DELETE', `/program/days/${second!.id}`)).body)).toEqual([
      'Понедельник',
      'Пятница',
    ]);
    await call('DELETE', `/program/days/${third!.id}`);
    const last = await call('DELETE', `/program/days/${first!.id}`);
    expect(last.status).toBe(409);
    expect(last.body.error?.code).toBe('LAST_DAY');
  });
});

describe('exercises of a day', () => {
  it('adds an exercise to the end with default hint and rest', async () => {
    const { call, program, cookies } = await signIn();
    const [day] = await program();
    const library = (await app.inject({ url: '/api/exercises', cookies })).json<Exercise[]>();
    const plank = library.find(({ slug }) => slug === 'plank')!;

    const added = await call('POST', `/program/days/${day!.id}/exercises`, {
      exerciseId: plank.id,
    });
    expect(added.body[0]?.exercises.at(-1)).toMatchObject({
      hint: '4 × 10–12',
      restSeconds: 90,
      exercise: { slug: 'plank' },
    });
  });

  it('changes the hint and rest, then removes the exercise', async () => {
    const { call, program } = await signIn();
    const item = (await program())[0]!.exercises[0]!;

    const changed = await call('PATCH', `/program/exercises/${item.id}`, {
      hint: '5 × 5',
      restSeconds: 180,
    });
    expect(changed.body[0]?.exercises[0]).toMatchObject({ hint: '5 × 5', restSeconds: 180 });
    expect((await call('PATCH', `/program/exercises/${item.id}`, { restSeconds: -5 })).status).toBe(
      400,
    );

    const removed = await call('DELETE', `/program/exercises/${item.id}`);
    expect(removed.body[0]?.exercises).toHaveLength(7);
    expect(removed.body[0]?.exercises.some(({ id }) => id === item.id)).toBe(false);
  });

  it('reorders exercises inside a day', async () => {
    const { call, program } = await signIn();
    const day = (await program())[0]!;
    const ids = day.exercises.map(({ id }) => id).reverse();

    const reordered = await call('PUT', `/program/days/${day.id}/order`, { ids });
    expect(reordered.body[0]?.exercises.map(({ id }) => id)).toEqual(ids);
  });
});

describe('isolation', () => {
  it('does not let one user touch the program of another', async () => {
    const owner = await signIn();
    const stranger = await signIn();
    const day = (await owner.program())[0]!;
    const item = day.exercises[0]!;

    const attempts = [
      await stranger.call('PATCH', `/program/days/${day.id}`, { name: 'Чужой' }),
      await stranger.call('DELETE', `/program/days/${day.id}`),
      await stranger.call('PATCH', `/program/exercises/${item.id}`, { hint: '1 × 1' }),
      await stranger.call('DELETE', `/program/exercises/${item.id}`),
      await stranger.call('PUT', `/program/days/${day.id}/order`, { ids: [item.id] }),
    ];
    expect(attempts.map(({ status }) => status)).toEqual([404, 404, 404, 404, 404]);
    expect((await owner.program())[0]).toEqual(day);
  });

  it('does not let a user add an exercise created by someone else', async () => {
    const author = await signIn();
    const other = await signIn();
    const created = await app.inject({
      method: 'POST',
      url: '/api/exercises',
      cookies: author.cookies,
      payload: { name: 'Секретное', primaryMuscles: ['abs'], secondaryMuscles: [] },
    });
    const day = (await other.program())[0]!;
    const attempt = await other.call('POST', `/program/days/${day.id}/exercises`, {
      exerciseId: created.json<Exercise>().id,
    });
    expect(attempt.status).toBe(404);
  });
});
