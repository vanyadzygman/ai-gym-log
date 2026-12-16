import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { exercises } from '../../test/fixtures';
import { renderApp } from '../../test/render-app';

const names = () =>
  within(screen.getByRole('list', { name: 'Упражнения' }))
    .getAllByRole('link')
    .map((link) => link.querySelector('span span')?.textContent);

it('searches and filters by muscle group', async () => {
  renderApp('/exercises', { 'GET /api/exercises': [200, exercises] });
  await screen.findByRole('list', { name: 'Упражнения' });
  expect(names()).toEqual(['Жим штанги лёжа', 'Планка', 'Тяга верхнего блока широким хватом']);

  await userEvent.click(screen.getByRole('button', { name: 'Спина' }));
  expect(names()).toEqual(['Тяга верхнего блока широким хватом']);

  await userEvent.click(screen.getByRole('button', { name: 'Все' }));
  await userEvent.type(screen.getByRole('searchbox', { name: 'Найти упражнение' }), 'жим');
  expect(names()).toEqual(['Жим штанги лёжа']);

  await userEvent.type(screen.getByRole('searchbox'), ' ногами');
  expect(screen.getByText('Ничего не нашлось')).toBeVisible();
});

it('opens the card of an exercise with its muscles', async () => {
  renderApp('/exercises', { 'GET /api/exercises': [200, exercises] });
  await userEvent.click(await screen.findByRole('link', { name: /Жим штанги лёжа/ }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Жим штанги лёжа' })).toBeVisible();
  expect(screen.getByText('Штанга')).toBeVisible();
  expect(screen.getByRole('img', { name: /Схема мышц/ })).toBeVisible();
  expect(screen.getByText('Трицепс, передняя дельта')).toBeVisible();
});
