import type { Workout } from '@gym-log/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { useRestTimer } from '../../features/workouts';
import {
  benchPress,
  dumbbellPress,
  mondayWorkout,
  plank,
  program,
  pulldown,
} from '../../test/fixtures';
import { renderApp } from '../../test/render-app';

const [bench, pull] = mondayWorkout.exercises as [
  Workout['exercises'][number],
  Workout['exercises'][number],
];
const workoutUrl = `/api/workouts/${mondayWorkout.id}`;
const exerciseUrl = (id: string) => `/api/workouts/exercises/${id}`;
const withBench = (change: Partial<typeof bench>): Workout => ({
  ...mondayWorkout,
  exercises: [{ ...bench, ...change }, pull],
});
const current = {
  'GET /api/workouts/current': [200, { workout: mondayWorkout }] as [number, unknown],
};

beforeEach(() => useRestTimer.getState().stop());

it('shows the exercises, the progress and the weight of the last time', async () => {
  renderApp('/workout', { ...current });

  expect(await screen.findByRole('heading', { name: 'Понедельник' })).toBeVisible();
  expect(screen.getByText('0 из 2')).toBeVisible();
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  // The first exercise that is not done yet is open.
  expect(screen.getByRole('button', { name: `Свернуть: ${benchPress.name}` })).toBeVisible();
  expect(screen.getByLabelText('Рабочий вес')).toHaveValue('');
  expect(screen.getByText('в прошлый раз: 60 кг')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Отдых 2:30' })).toBeVisible();
});

it('marks an exercise done with a tap', async () => {
  const { sentBody } = renderApp('/workout', {
    ...current,
    [`PATCH ${exerciseUrl(bench.id)}`]: [200, withBench({ status: 'done' })],
  });

  const mark = await screen.findByRole('button', { name: /Жим штанги лёжа/, pressed: false });
  await userEvent.click(mark);
  expect(screen.getByRole('button', { name: /Жим штанги лёжа/, pressed: true })).toBeVisible();
  expect(screen.getByText('1 из 2')).toBeVisible();
  expect(sentBody(`PATCH ${exerciseUrl(bench.id)}`)).toEqual({ status: 'done' });
});

it('saves the weight with a comma when the field is left', async () => {
  const { sentBody } = renderApp('/workout', {
    ...current,
    [`PATCH ${exerciseUrl(bench.id)}`]: [200, withBench({ weightKg: 62.5 })],
  });

  await userEvent.type(await screen.findByLabelText('Рабочий вес'), '62,5');
  await userEvent.tab();
  expect(sentBody(`PATCH ${exerciseUrl(bench.id)}`)).toEqual({ weightKg: 62.5 });
});

it('explains a wrong weight and does not send it', async () => {
  const { sentBody } = renderApp('/workout', { ...current });

  await userEvent.type(await screen.findByLabelText('Рабочий вес'), 'много');
  await userEvent.tab();
  expect(screen.getByRole('alert')).toHaveTextContent('Введите вес числом');
  expect(sentBody(`PATCH ${exerciseUrl(bench.id)}`)).toBeUndefined();
});

it('skips an exercise', async () => {
  const { sentBody } = renderApp('/workout', {
    ...current,
    [`PATCH ${exerciseUrl(bench.id)}`]: [200, withBench({ status: 'skipped' })],
  });

  await userEvent.click(await screen.findByRole('button', { name: 'Пропустить' }));
  expect(sentBody(`PATCH ${exerciseUrl(bench.id)}`)).toEqual({ status: 'skipped' });
  expect(await screen.findByText('Пропущено')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Вернуть' })).toBeVisible();
});

it('replaces an exercise with one for the same muscles', async () => {
  const replaced = withBench({
    name: dumbbellPress.name,
    exercise: dumbbellPress,
    replacedName: benchPress.name,
  });
  const { sentBody } = renderApp('/workout', {
    ...current,
    'GET /api/exercises': [200, [benchPress, dumbbellPress, plank, pulldown]],
    [`POST ${exerciseUrl(bench.id)}/replace`]: [200, replaced],
  });

  await userEvent.click(await screen.findByRole('button', { name: 'Заменить' }));
  const sheet = screen.getByRole('dialog', { name: 'Чем заменить жим штанги лёжа?' });
  expect(within(sheet).getByText('На те же мышцы')).toBeVisible();
  // Only chest exercises, and not the ones already in the workout.
  expect(within(sheet).getAllByRole('button', { name: /^Выбрать/ })).toHaveLength(1);

  await userEvent.click(within(sheet).getByRole('button', { name: 'Выбрать: Жим гантелей лёжа' }));
  expect(sentBody(`POST ${exerciseUrl(bench.id)}/replace`)).toEqual({
    exerciseId: dumbbellPress.id,
  });
  expect(await screen.findByText(/по программе: Жим штанги лёжа/)).toBeVisible();
});

it('starts the rest timer with the rest of the exercise', async () => {
  renderApp('/workout', { ...current });

  await userEvent.click(await screen.findByRole('button', { name: 'Отдых 2:30' }));
  expect(screen.getByRole('timer')).toHaveTextContent('2:30');
  expect(screen.getByRole('button', { name: '+15 с' })).toBeVisible();
});

it('finishes the workout and goes home with a message', async () => {
  const finished = { ...mondayWorkout, finishedAt: '2026-12-17T16:00:00.000Z' };
  let done = false;
  renderApp('/workout', {
    'GET /api/workouts/current': () => [200, { workout: done ? null : mondayWorkout }],
    [`POST ${workoutUrl}/finish`]: () => {
      done = true;
      return [200, finished];
    },
    'GET /api/program': [200, program],
    'GET /api/workouts/next': [200, { dayId: program[1]?.id, lastDates: {} }],
  });

  await userEvent.click(await screen.findByRole('button', { name: 'Завершить тренировку' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Тренировка «Понедельник» сохранена');
  expect(await screen.findByRole('heading', { name: 'Среда' })).toBeVisible();
});

it('cancels the workout after a confirmation', async () => {
  let cancelled = false;
  renderApp('/workout', {
    'GET /api/workouts/current': () => [200, { workout: cancelled ? null : mondayWorkout }],
    [`DELETE ${workoutUrl}`]: () => {
      cancelled = true;
      return [204];
    },
    'GET /api/program': [200, program],
    'GET /api/workouts/next': [200, { dayId: program[0]?.id, lastDates: {} }],
  });

  await userEvent.click(await screen.findByRole('button', { name: 'Отменить тренировку' }));
  const confirm = screen.getByRole('dialog', { name: 'Отменить тренировку?' });
  await userEvent.click(within(confirm).getByRole('button', { name: 'Отменить тренировку' }));
  expect(await screen.findByText('Следующая тренировка')).toBeVisible();
});
