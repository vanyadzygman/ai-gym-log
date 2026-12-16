import type { Exercise } from '@gym-log/shared';
import { expect, it } from 'vitest';
import { filterExercises } from './queries';

const exercise = (name: string, primaryMuscles: Exercise['primaryMuscles']): Exercise => ({
  id: name,
  slug: null,
  name,
  primaryMuscles,
  secondaryMuscles: [],
  equipment: 'other',
});

const all = [
  exercise('Жим штанги лёжа', ['chest']),
  exercise('Тяга верхнего блока узким хватом', ['lats']),
  exercise('Подъём ног в висе', ['abs']),
];
const names = (list: Exercise[]) => list.map(({ name }) => name);

it('finds by any words of the name, ignoring case and "ё"', () => {
  expect(names(filterExercises(all, 'жим ЛЕЖА', null))).toEqual(['Жим штанги лёжа']);
  expect(names(filterExercises(all, 'блока узким', null))).toEqual([
    'Тяга верхнего блока узким хватом',
  ]);
  expect(names(filterExercises(all, 'подъем', null))).toEqual(['Подъём ног в висе']);
});

it('filters by the group of main muscles', () => {
  expect(names(filterExercises(all, '', 'back'))).toEqual(['Тяга верхнего блока узким хватом']);
  expect(names(filterExercises(all, 'жим', 'back'))).toEqual([]);
});
