import { describe, expect, it } from 'vitest';
import { addDays, summarize, weekStart } from './weeks';

const workouts = (...dates: string[]) => dates.map((date) => ({ date, count: 1 }));

describe('weekStart', () => {
  it('goes back to Monday', () => {
    expect(weekStart('2026-12-14')).toBe('2026-12-14');
    expect(weekStart('2026-12-18')).toBe('2026-12-14');
    // Sunday ends the week, it does not start a new one.
    expect(weekStart('2026-12-20')).toBe('2026-12-14');
  });

  it('crosses months and years', () => {
    expect(weekStart('2026-12-03')).toBe('2026-11-30');
    expect(weekStart('2027-01-01')).toBe('2026-12-28');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
  });
});

describe('summarize', () => {
  it('counts the month of today and all time', () => {
    const stats = summarize(workouts('2026-11-30', '2026-12-01', '2026-12-31'), '2026-12-18', 3);
    expect(stats).toMatchObject({ month: 2, total: 3 });
    expect(summarize([{ date: '2026-12-01', count: 2 }], '2026-12-18', 3).month).toBe(2);
  });

  it('shows the last 8 weeks with the current one at the end', () => {
    const { weeks } = summarize(
      workouts('2026-10-25', '2026-10-26', '2026-12-20'),
      '2026-12-18',
      3,
    );
    expect(weeks).toHaveLength(8);
    expect(weeks[0]).toEqual({ start: '2026-10-26', count: 1 });
    expect(weeks[7]).toEqual({ start: '2026-12-14', count: 1 });
  });

  it('counts weeks in a row with the goal reached', () => {
    const done = workouts(
      // Not enough: this week ends the streak.
      '2026-11-16',
      '2026-11-18',
      // Two full weeks, the second one goes over a month boundary.
      '2026-11-23',
      '2026-11-25',
      '2026-11-27',
      '2026-11-30',
      '2026-12-02',
      '2026-12-06',
    );
    expect(summarize(done, '2026-12-08', 3).streak).toBe(2);
    expect(summarize(done, '2026-12-08', 2).streak).toBe(3);
  });

  it('does not break the streak while the current week is not over', () => {
    const lastWeek = workouts('2026-12-07', '2026-12-09', '2026-12-11');
    expect(summarize(lastWeek, '2026-12-14', 3).streak).toBe(1);

    const thisWeekToo = [...lastWeek, ...workouts('2026-12-14', '2026-12-15', '2026-12-16')];
    expect(summarize(thisWeekToo, '2026-12-16', 3).streak).toBe(2);
  });

  it('starts from zero after a missed week', () => {
    const done = workouts('2026-11-30', '2026-12-01', '2026-12-02');
    expect(summarize(done, '2026-12-14', 3).streak).toBe(0);
    expect(summarize([], '2026-12-14', 3)).toMatchObject({ month: 0, total: 0, streak: 0 });
  });
});
