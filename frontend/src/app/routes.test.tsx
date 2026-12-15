import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { guest, renderApp } from '../test/render-app';

const title = (name: string) => screen.findByRole('heading', { level: 1, name });

it('switches sections from the bottom navigation', async () => {
  renderApp('/');
  await userEvent.click(await screen.findByRole('link', { name: 'Календарь' }));
  expect(await title('Календарь')).toBeVisible();
});

it('opens settings from the home screen and returns back', async () => {
  renderApp('/');
  await userEvent.click(await screen.findByRole('link', { name: 'Настройки' }));
  expect(await title('Настройки')).toBeVisible();
  await userEvent.click(screen.getByRole('link', { name: 'Назад' }));
  expect(await title('Статистика')).toBeVisible();
});

it('explains that the page does not exist', async () => {
  renderApp('/nope');
  expect(await screen.findByRole('link', { name: 'Вернуться на главную' })).toBeVisible();
});

it('sends a guest to the login screen', async () => {
  renderApp('/calendar', { 'GET /api/auth/me': guest });
  expect(await screen.findByRole('button', { name: 'Войти' })).toBeVisible();
});

it('does not show the login screen to a signed-in user', async () => {
  renderApp('/login');
  expect(await screen.findByRole('navigation', { name: 'Разделы' })).toBeVisible();
});
