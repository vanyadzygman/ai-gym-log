import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useRestTimer } from '../timer';
import { RestTimer } from './RestTimer';

const vibrate = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true });
  useRestTimer.getState().stop();
});

afterEach(() => {
  vi.useRealTimers();
  vibrate.mockReset();
});

const wait = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

it('counts down from the end time, adds time and signals the end', () => {
  render(<RestTimer />);
  expect(screen.queryByRole('timer')).not.toBeInTheDocument();

  act(() => useRestTimer.getState().start(90));
  expect(screen.getByRole('timer')).toHaveTextContent('1:30');

  wait(30_000);
  expect(screen.getByRole('timer')).toHaveTextContent('1:00');

  fireEvent.click(screen.getByRole('button', { name: '+15 с' }));
  wait(300);
  expect(screen.getByRole('timer')).toHaveTextContent('1:15');

  wait(75_000);
  expect(screen.getByRole('timer', { name: 'Отдых окончен' })).toHaveTextContent('0:00');
  expect(vibrate).toHaveBeenCalledOnce();

  fireEvent.click(screen.getByRole('button', { name: 'Готово' }));
  expect(screen.queryByRole('timer')).not.toBeInTheDocument();
});

it('survives a reload and does not ring for a rest that ended before it', () => {
  useRestTimer.setState({ endsAt: Date.now() - 1000, total: 90_000 });
  render(<RestTimer />);
  wait(300);
  expect(screen.getByRole('timer', { name: 'Отдых окончен' })).toBeVisible();
  expect(vibrate).not.toHaveBeenCalled();
});

it('forgets a rest that ended long ago', () => {
  useRestTimer.setState({ endsAt: Date.now() - 10 * 60 * 1000, total: 90_000 });
  render(<RestTimer />);
  expect(screen.queryByRole('timer')).not.toBeInTheDocument();
});

it('skips the rest', () => {
  render(<RestTimer />);
  act(() => useRestTimer.getState().start(60));
  fireEvent.click(screen.getByRole('button', { name: 'Пропустить' }));
  expect(screen.queryByRole('timer')).not.toBeInTheDocument();
});
