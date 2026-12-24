import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { errorReply, guest, renderApp, testUser } from '../../test/render-app';

async function fillIn(email: string, password: string, button: string) {
  await userEvent.type(await screen.findByLabelText('Email'), email);
  await userEvent.type(screen.getByLabelText('Пароль'), password);
  await userEvent.click(screen.getByRole('button', { name: button }));
}

describe('login', () => {
  it('opens the app after a successful login', async () => {
    const { sentBody } = renderApp('/login', {
      'GET /api/auth/me': guest,
      'POST /api/auth/login': [200, testUser],
    });
    await fillIn('Alex@Example.com', 'pass', 'Войти');

    expect(await screen.findByRole('navigation', { name: 'Разделы' })).toBeVisible();
    expect(sentBody('POST /api/auth/login')).toEqual({
      email: 'alex@example.com',
      password: 'pass',
    });
  });

  it('shows the message of the server', async () => {
    renderApp('/login', {
      'GET /api/auth/me': guest,
      'POST /api/auth/login': errorReply(401, 'INVALID_CREDENTIALS', 'Неверный email или пароль'),
    });
    await fillIn('alex@example.com', 'wrong', 'Войти');
    expect(await screen.findByRole('alert')).toHaveTextContent('Неверный email или пароль');
  });

  it('explains that there is no connection', async () => {
    renderApp('/login', { 'GET /api/auth/me': guest });
    await fillIn('alex@example.com', 'pass', 'Войти');
    expect(await screen.findByRole('alert')).toHaveTextContent('Нет связи с сервером');
  });
});

describe('registration', () => {
  it('checks the fields before sending', async () => {
    const { sentBody } = renderApp('/register', { 'GET /api/auth/me': guest });
    await fillIn('alex', '123', 'Создать аккаунт');

    expect(await screen.findByLabelText('Email')).toHaveAccessibleDescription(/Введите email/);
    expect(screen.getByLabelText('Пароль')).toHaveAccessibleDescription(
      'Нужно хотя бы 4 символа, сейчас 3',
    );
    expect(sentBody('POST /api/auth/register')).toBeUndefined();
  });

  it('opens the app for a new user', async () => {
    renderApp('/register', {
      'GET /api/auth/me': guest,
      'POST /api/auth/register': [201, testUser],
    });
    await fillIn('alex@example.com', 'pass', 'Создать аккаунт');
    expect(await screen.findByRole('navigation', { name: 'Разделы' })).toBeVisible();
  });
});

describe('session', () => {
  it('takes the answer index.html has asked for', async () => {
    window.earlySession = Promise.resolve(new Response(JSON.stringify(testUser)));
    renderApp('/', { 'GET /api/auth/me': guest });
    expect(await screen.findByRole('navigation', { name: 'Разделы' })).toBeVisible();
  });

  it('asks again when index.html got no answer', async () => {
    window.earlySession = Promise.resolve(undefined);
    renderApp('/');
    expect(await screen.findByRole('navigation', { name: 'Разделы' })).toBeVisible();
  });

  it('signs out from settings', async () => {
    renderApp('/settings', { 'POST /api/auth/logout': [204] });
    expect(await screen.findByText(testUser.email)).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Выйти' }));
    expect(await screen.findByRole('button', { name: 'Войти' })).toBeVisible();
  });
});
