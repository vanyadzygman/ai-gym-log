import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { expect, it } from 'vitest';
import { routes } from './routes';

const open = (path: string) =>
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);

it('switches sections from the bottom navigation', async () => {
  open('/');
  await userEvent.click(screen.getByRole('link', { name: 'Календарь' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Календарь' })).toBeVisible();
});

it('opens settings from the home screen and returns back', async () => {
  open('/');
  await userEvent.click(screen.getByRole('link', { name: 'Настройки' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Настройки' })).toBeVisible();
  await userEvent.click(screen.getByRole('link', { name: 'Назад' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Статистика' })).toBeVisible();
});

it('explains that the page does not exist', () => {
  open('/nope');
  expect(screen.getByRole('link', { name: 'Вернуться на главную' })).toBeVisible();
});
