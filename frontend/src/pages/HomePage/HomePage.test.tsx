import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { monday, mondayWorkout, program, wednesday } from '../../test/fixtures';
import { renderApp } from '../../test/render-app';

const next = { dayId: monday.id, lastDates: { [wednesday.id]: '2026-12-10' } };

it('suggests the next day and starts it', async () => {
  let started = false;
  const { sentBody } = renderApp('/', {
    'GET /api/workouts/current': () => [200, { workout: started ? mondayWorkout : null }],
    'GET /api/program': [200, program],
    'GET /api/workouts/next': [200, next],
    'POST /api/workouts': () => {
      started = true;
      return [201, mondayWorkout];
    },
  });

  expect(await screen.findByRole('heading', { name: 'Понедельник' })).toBeVisible();
  expect(screen.getByText('Следующая тренировка')).toBeVisible();
  expect(screen.getByText('2 упражнения')).toBeVisible();
  expect(screen.getByRole('button', { name: /Среда/ })).toHaveTextContent(
    'в прошлый раз 10 декабря',
  );

  await userEvent.click(screen.getByRole('button', { name: 'Начать' }));
  expect(await screen.findByRole('progressbar', { name: 'Выполнено упражнений' })).toBeVisible();
  expect(sentBody('POST /api/workouts')).toMatchObject({ dayId: monday.id });
});

it('lets the user pick another day', async () => {
  renderApp('/', {
    'GET /api/workouts/current': [200, { workout: null }],
    'GET /api/program': [200, program],
    'GET /api/workouts/next': [200, next],
  });

  await userEvent.click(await screen.findByRole('button', { name: /Среда/ }));
  expect(screen.getByRole('heading', { name: 'Среда' })).toBeVisible();
  expect(screen.getByText('Выбранный день')).toBeVisible();
  // Wednesday has no exercises yet, so there is nothing to start.
  expect(screen.queryByRole('button', { name: 'Начать' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Добавить упражнения' })).toHaveAttribute(
    'href',
    `/program/${wednesday.id}`,
  );
  expect(screen.getByRole('button', { name: /Понедельник/ })).toHaveTextContent('ещё не было');
});

it('offers to continue a workout in progress', async () => {
  renderApp('/', { 'GET /api/workouts/current': [200, { workout: mondayWorkout }] });

  expect(await screen.findByText('Тренировка идёт')).toBeVisible();
  expect(screen.getByText('Выполнено 0 из 2')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Продолжить' })).toHaveAttribute('href', '/workout');
});
