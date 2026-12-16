import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { exercises } from '../../test/fixtures';
import { renderApp } from '../../test/render-app';

const own = {
  id: '0193c0de-0000-7000-8000-000000000999',
  slug: null,
  name: 'Жим Арнольда',
  primaryMuscles: ['frontDelts'],
  secondaryMuscles: ['triceps'],
  equipment: 'other',
};

it('asks for a name and a main muscle', async () => {
  const { sentBody } = renderApp('/exercises/new');
  await userEvent.click(await screen.findByRole('button', { name: 'Создать упражнение' }));
  expect(screen.getByLabelText('Название')).toHaveAccessibleDescription('Введите название');
  expect(screen.getByText('Отметьте хотя бы одну мышцу')).toBeVisible();
  expect(sentBody('POST /api/exercises')).toBeUndefined();
});

it('creates an exercise and opens its card', async () => {
  const { sentBody } = renderApp('/exercises/new', {
    'POST /api/exercises': [201, own],
    'GET /api/exercises': [200, [...exercises, own]],
  });
  await userEvent.type(await screen.findByLabelText('Название'), 'Жим Арнольда');
  const [primaryDelts, secondaryDelts] = screen.getAllByRole('button', { name: 'передняя дельта' });
  await userEvent.click(secondaryDelts!);
  await userEvent.click(primaryDelts!);
  await userEvent.click(screen.getAllByRole('button', { name: 'трицепс' })[1]!);
  await userEvent.click(screen.getByRole('button', { name: 'Создать упражнение' }));

  expect(sentBody('POST /api/exercises')).toEqual({
    name: 'Жим Арнольда',
    primaryMuscles: ['frontDelts'],
    secondaryMuscles: ['triceps'],
  });
  expect(await screen.findByRole('heading', { level: 1, name: 'Жим Арнольда' })).toBeVisible();
});
