import type { Exercise } from '@gym-log/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { App } from '../../app';
import { createTestApp, registerTestUser } from '../../test/helpers';
import { exerciseLibrary } from './exercise-library';

let app: App;
beforeAll(() => {
  app = createTestApp();
});
afterAll(() => app.close());

const custom = {
  name: 'Жим Арнольда',
  primaryMuscles: ['frontDelts'],
  secondaryMuscles: ['triceps'],
};

describe('exercises', () => {
  it('needs a signed-in user', async () => {
    expect((await app.inject('/api/exercises')).statusCode).toBe(401);
  });

  it('lists the whole library sorted by name', async () => {
    const { cookies } = await registerTestUser(app);
    const list = (await app.inject({ url: '/api/exercises', cookies })).json<Exercise[]>();
    const names = list.map(({ name }) => name);

    expect(list).toHaveLength(exerciseLibrary.length);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it('creates an own exercise that only its author sees', async () => {
    const author = await registerTestUser(app);
    const other = await registerTestUser(app);

    const created = await app.inject({
      method: 'POST',
      url: '/api/exercises',
      cookies: author.cookies,
      payload: custom,
    });
    expect(created.statusCode).toBe(201);
    const { id } = created.json<Exercise>();
    expect(created.json()).toMatchObject({ ...custom, slug: null, equipment: 'other' });

    const own = await app.inject({ url: `/api/exercises/${id}`, cookies: author.cookies });
    expect(own.statusCode).toBe(200);
    const foreign = await app.inject({ url: `/api/exercises/${id}`, cookies: other.cookies });
    expect(foreign.statusCode).toBe(404);
    const othersList = (await app.inject({ url: '/api/exercises', cookies: other.cookies })).json<
      Exercise[]
    >();
    expect(othersList.some((exercise) => exercise.id === id)).toBe(false);
  });

  it.each([
    ['an empty name', { ...custom, name: ' ' }],
    ['no main muscles', { ...custom, primaryMuscles: [] }],
    ['a muscle both main and helping', { ...custom, secondaryMuscles: ['frontDelts'] }],
    ['an unknown muscle', { ...custom, primaryMuscles: ['wings'] }],
  ])('rejects %s', async (_name, payload) => {
    const { cookies } = await registerTestUser(app);
    const response = await app.inject({ method: 'POST', url: '/api/exercises', cookies, payload });
    expect(response.statusCode).toBe(400);
  });
});
