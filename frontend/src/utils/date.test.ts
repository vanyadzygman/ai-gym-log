import { describe, expect, it } from 'vitest';
import {
  addMonths,
  formatDayMonth,
  formatDuration,
  formatMonth,
  formatShortDate,
  inMonth,
  localDate,
  monthDays,
} from './date';

describe('dates', () => {
  it('takes the date of the phone, not of UTC', () => {
    expect(localDate(new Date(2026, 11, 17, 23, 59))).toBe('2026-12-17');
    expect(localDate(new Date(2027, 0, 1, 0, 5))).toBe('2027-01-01');
  });

  it('shows the year only when it differs', () => {
    const today = new Date(2026, 11, 17);
    expect(formatDayMonth('2026-12-09', today)).toBe('9 декабря');
    expect(formatDayMonth('2025-03-01', today)).toMatch(/^1 марта 2025/);
  });
});

describe('months', () => {
  it('moves across years', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(addMonths('2026-03', -1)).toBe('2026-02');
  });

  it('lists the days of a month from Monday', () => {
    // 1 December 2026 is a Tuesday.
    const december = monthDays('2026-12');
    expect(december.offset).toBe(1);
    expect(december.days).toHaveLength(31);
    expect(december.days.at(-1)).toBe('2026-12-31');

    // February 2027 starts on a Monday, February 2028 has 29 days.
    expect(monthDays('2027-02')).toMatchObject({ offset: 0 });
    expect(monthDays('2028-02').days).toHaveLength(29);
    expect(monthDays('2026-11').offset).toBe(6);
  });

  it('names the month', () => {
    expect(formatMonth('2026-12')).toBe('Декабрь 2026');
    expect(inMonth('2026-05-03')).toBe('в мае');
    expect(formatShortDate('2026-10-05')).toBe('5.10');
  });
});

describe('formatDuration', () => {
  it('shows hours and minutes', () => {
    expect(formatDuration('2026-12-11T17:00:00Z', '2026-12-11T18:12:20Z')).toBe('1 ч 12 мин');
    expect(formatDuration('2026-12-11T17:00:00Z', '2026-12-11T17:45:00Z')).toBe('45 мин');
    expect(formatDuration('2026-12-11T17:00:00Z', '2026-12-11T17:00:10Z')).toBe('1 мин');
  });
});
