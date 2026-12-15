import { expect, it } from 'vitest';
import { exerciseLibrary } from '../exercises/exercise-library';
import { starterProgram } from './starter-program';

it('uses only exercises from the library', () => {
  const slugs = new Set<string>(exerciseLibrary.map(({ slug }) => slug));
  const used = starterProgram.flatMap(({ exercises }) => exercises.map(({ slug }) => slug));
  expect(used.filter((slug) => !slugs.has(slug))).toEqual([]);
});

it('follows the plan of the owner: three days, eight exercises each', () => {
  expect(starterProgram.map(({ exercises }) => exercises.length)).toEqual([8, 8, 8]);
});
