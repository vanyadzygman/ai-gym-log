import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { monday, program, wednesday } from '../../test/fixtures';
import { renderApp } from '../../test/render-app';

it('lists the days in order with the number of exercises', async () => {
  renderApp('/program', { 'GET /api/program': [200, program] });
  const list = await screen.findByRole('list', { name: 'Дни программы' });
  const rows = within(list).getAllByRole('link');
  expect(rows.map((row) => row.textContent)).toEqual([
    'Понедельник2 упражнения',
    'Среда0 упражнений',
  ]);
  expect(screen.getByRole('button', { name: 'Переместить: Понедельник' })).toBeVisible();
  expect(screen.getByText(/Можно добавить ещё 5/)).toBeVisible();
});

it('opens a new day after adding it', async () => {
  const added = {
    ...wednesday,
    id: '0193c0de-0000-7000-8000-000000000003',
    name: 'День 3',
    color: 'violet' as const,
  };
  renderApp('/program', {
    'GET /api/program': [200, program],
    'POST /api/program/days': [200, [monday, wednesday, added]],
  });
  await userEvent.click(await screen.findByRole('button', { name: 'Добавить день' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'День 3' })).toBeVisible();
});

it('does not offer to add an eighth day', async () => {
  const seven = Array.from({ length: 7 }, (_, n) => ({
    ...wednesday,
    id: `0193c0de-0000-7000-8000-00000000002${n}`,
    name: `День ${n + 1}`,
  }));
  renderApp('/program', { 'GET /api/program': [200, seven] });
  expect(await screen.findByRole('button', { name: 'Добавить день' })).toBeDisabled();
  expect(screen.getByText(/Это максимум: 7 дней/)).toBeVisible();
});
