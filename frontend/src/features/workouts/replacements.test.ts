import type { Exercise } from '@gym-log/shared';
import { expect, it } from 'vitest';
import { benchPress, dumbbellPress, plank, pulldown } from '../../test/fixtures';
import { sameMuscles } from './replacements';

const dips: Exercise = {
  ...benchPress,
  id: '0193c0de-0000-7000-8000-000000000105',
  slug: 'dips',
  name: 'Отжимания на брусьях',
  primaryMuscles: ['triceps', 'chest'],
};

it('offers exercises for the same main muscles, the closest first', () => {
  const closePress = { ...benchPress, primaryMuscles: ['chest', 'triceps'] } as Exercise;
  const all = [dips, dumbbellPress, plank, pulldown];

  expect(sameMuscles(closePress, all).map(({ name }) => name)).toEqual([
    'Отжимания на брусьях',
    'Жим гантелей лёжа',
  ]);
  expect(sameMuscles(benchPress, [benchPress, ...all], 1)).toHaveLength(1);
  expect(sameMuscles(plank, [dips, pulldown])).toEqual([]);
});
