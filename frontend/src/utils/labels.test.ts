import { expect, it } from 'vitest';
import { formatRest, listMuscles, plural } from './labels';

it('formats rest as minutes and seconds', () => {
  expect([0, 45, 60, 90, 150].map(formatRest)).toEqual(['0:00', '0:45', '1:00', '1:30', '2:30']);
});

it('chooses the Russian plural form', () => {
  const forms: [string, string, string] = ['упражнение', 'упражнения', 'упражнений'];
  expect([1, 3, 5, 11, 21, 22, 112].map((n) => plural(n, forms))).toEqual([
    'упражнение',
    'упражнения',
    'упражнений',
    'упражнений',
    'упражнение',
    'упражнения',
    'упражнений',
  ]);
});

it('lists muscles starting with a capital letter', () => {
  expect(listMuscles(['chest', 'triceps'])).toBe('Грудь, трицепс');
});
