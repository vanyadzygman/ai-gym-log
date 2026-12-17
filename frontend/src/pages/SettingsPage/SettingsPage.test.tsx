import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { errorReply, renderApp, testUser } from '../../test/render-app';

afterEach(() => {
  document.documentElement.dataset.theme = 'dark';
  localStorage.clear();
});

it('switches the theme at once and remembers it', async () => {
  const { sentBody } = renderApp('/settings', {
    'PATCH /api/settings': [200, { ...testUser, theme: 'light' }],
  });

  expect(await screen.findByRole('radio', { name: 'Тёмная' })).toBeChecked();
  await userEvent.click(screen.getByRole('radio', { name: 'Светлая' }));

  expect(screen.getByRole('radio', { name: 'Светлая' })).toBeChecked();
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(localStorage.getItem('gym-log-theme')).toBe('light');
  expect(sentBody('PATCH /api/settings')).toEqual({ theme: 'light' });
});

it('changes the weekly goal within limits', async () => {
  const { sentBody } = renderApp('/settings', {
    'GET /api/auth/me': [200, { ...testUser, weeklyGoal: 6 }],
    'PATCH /api/settings': [200, { ...testUser, weeklyGoal: 7 }],
  });

  const goal = await screen.findByRole('group', { name: 'Цель на неделю' });
  expect(goal).toHaveTextContent('6тренировок');
  await userEvent.click(screen.getByRole('button', { name: 'Больше тренировок' }));

  expect(goal).toHaveTextContent('7тренировок');
  expect(screen.getByRole('button', { name: 'Больше тренировок' })).toBeDisabled();
  expect(sentBody('PATCH /api/settings')).toEqual({ weeklyGoal: 7 });
});

it('rolls the change back when it is not saved', async () => {
  renderApp('/settings', {
    'PATCH /api/settings': errorReply(500, 'INTERNAL', 'Что-то пошло не так. Попробуйте ещё раз'),
  });

  await userEvent.click(await screen.findByRole('button', { name: 'Меньше тренировок' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Что-то пошло не так');
  expect(screen.getByRole('group', { name: 'Цель на неделю' })).toHaveTextContent('3тренировки');
});
