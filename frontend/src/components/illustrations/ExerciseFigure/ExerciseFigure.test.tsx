import type { Muscle } from '@gym-log/shared';
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
// The starter program lives in the backend; the test reads it so the two cannot drift apart.
import { starterProgram } from '../../../../../backend/src/modules/program/starter-program';
import { ExerciseFigure } from './ExerciseFigure';
import { figureBySlug } from './figures';

const exercise = {
  name: 'Жим штанги лёжа',
  primaryMuscles: ['chest'] as Muscle[],
  secondaryMuscles: [] as Muscle[],
};

it('draws the exercise when there is a figure for it', () => {
  render(<ExerciseFigure exercise={{ ...exercise, slug: 'bench-press' }} />);
  expect(screen.getByRole('img', { name: 'Жим штанги лёжа' })).toBeVisible();
});

it('shows the muscles of an exercise without a figure', () => {
  render(<ExerciseFigure exercise={{ ...exercise, slug: null }} />);
  expect(screen.getByRole('img', { name: 'Схема мышц' })).toBeVisible();
});

it('has a figure for every exercise of the starter program', () => {
  const slugs = starterProgram.flatMap((day) => day.exercises.map(({ slug }) => slug));
  expect(slugs.filter((slug) => !figureBySlug[slug])).toEqual([]);
});
