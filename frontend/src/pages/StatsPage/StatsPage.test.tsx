import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { renderApp } from '../../test/render-app';

const starts = ['19.10', '26.10', '2.11', '9.11', '16.11', '23.11', '30.11', '7.12'];
const weeks = starts.map((label, index) => {
  const [day, month] = label.split('.');
  return { start: `2026-${month}-${day!.padStart(2, '0')}`, count: index === 1 ? 2 : 3 };
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 13, 18, 42));
});
afterEach(() => {
  vi.useRealTimers();
});

it('shows the streak, the weeks and the totals', async () => {
  renderApp('/stats', {
    'GET /api/stats?date=2026-12-13': [
      200,
      { month: 5, total: 38, streak: 6, weeklyGoal: 3, weeks },
    ],
  });

  expect(
    await screen.findByRole('heading', { name: '6 недель подряд цель выполнена' }),
  ).toBeVisible();
  const list = within(screen.getByRole('list', { name: 'Тренировки по неделям' }));
  expect(list.getAllByRole('listitem')).toHaveLength(8);
  expect(list.getByText('Неделя с 26.10: 2 из 3')).toBeInTheDocument();

  expect(screen.getByText('Цель: 3 тренировки в неделю')).toBeVisible();
  expect(screen.getByText('тренировок в декабре', { exact: false })).toHaveTextContent('5');
  expect(screen.getByText('тренировок за всё время', { exact: false })).toHaveTextContent('38');
});

it('uses the right word forms', async () => {
  renderApp('/stats', {
    'GET /api/stats?date=2026-12-13': [
      200,
      { month: 1, total: 22, streak: 1, weeklyGoal: 5, weeks },
    ],
  });

  expect(
    await screen.findByRole('heading', { name: '1 неделю подряд цель выполнена' }),
  ).toBeVisible();
  expect(screen.getByText('Цель: 5 тренировок в неделю')).toBeVisible();
  expect(screen.getByText('тренировка в декабре')).toHaveTextContent('1тренировка');
  expect(screen.getByText('тренировки за всё время')).toHaveTextContent('22тренировки');
});

it('explains the goal before the first workout', async () => {
  renderApp('/stats', {
    'GET /api/stats?date=2026-12-13': [
      200,
      { month: 0, total: 0, streak: 0, weeklyGoal: 3, weeks },
    ],
  });

  expect(await screen.findByText('Статистика появится после первой тренировки')).toBeVisible();
  expect(screen.getByRole('link', { name: 'настройках' })).toHaveAttribute('href', '/settings');
});
