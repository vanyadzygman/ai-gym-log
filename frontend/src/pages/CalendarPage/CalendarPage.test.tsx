import type { WorkoutSummary } from '@gym-log/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { renderApp } from '../../test/render-app';

const summary = (
  n: number,
  date: string,
  dayName: string,
  dayColor: WorkoutSummary['dayColor'],
) => ({
  id: `0193c0de-0000-7000-8000-0000000007${String(n).padStart(2, '0')}`,
  dayName,
  dayColor,
  dayCover: 'bench' as const,
  date,
  done: 7,
  total: 8,
});

const december = [
  summary(1, '2026-12-02', 'Среда', 'yellow'),
  summary(2, '2026-12-04', 'Пятница', 'violet'),
  summary(3, '2026-12-07', 'Понедельник', 'mint'),
  summary(4, '2026-12-11', 'Пятница', 'violet'),
];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 13, 18, 42));
});
afterEach(() => {
  vi.useRealTimers();
});

it('shows the month and the latest workout', async () => {
  renderApp('/calendar', { 'GET /api/workouts?month=2026-12': [200, december] });

  expect(await screen.findByRole('heading', { name: 'Декабрь 2026' })).toBeVisible();
  const latest = await screen.findByRole('button', { name: '11 декабря, Пятница' });
  expect(latest).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: '13 декабря, сегодня' })).toBeVisible();

  const legend = within(screen.getByRole('list', { name: 'Дни программы' }));
  expect(legend.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'Среда',
    'Пятница',
    'Понедельник',
  ]);

  expect(screen.getByRole('link', { name: /Пятница, 11 декабря/ })).toHaveAttribute(
    'href',
    `/calendar/${december[3]!.id}`,
  );
  expect(screen.getByText('Выполнено 7 из 8')).toBeVisible();
});

it('shows what was done on the tapped date', async () => {
  renderApp('/calendar', { 'GET /api/workouts?month=2026-12': [200, december] });

  await userEvent.click(await screen.findByRole('button', { name: '2 декабря, Среда' }));
  expect(screen.getByRole('link', { name: /Среда, 2 декабря/ })).toBeVisible();
  expect(screen.queryByRole('link', { name: /11 декабря/ })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: '3 декабря' }));
  expect(screen.getByText('3 декабря: тренировок нет')).toBeVisible();
});

it('moves to other months, but not to the future', async () => {
  renderApp('/calendar', {
    'GET /api/workouts?month=2026-12': [200, december],
    'GET /api/workouts?month=2026-11': [200, []],
  });

  expect(await screen.findByRole('button', { name: 'Следующий месяц' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: 'Предыдущий месяц' }));

  expect(screen.getByRole('heading', { name: 'Ноябрь 2026' })).toBeVisible();
  expect(await screen.findByText('В этом месяце тренировок нет')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Следующий месяц' })).toBeEnabled();
});
