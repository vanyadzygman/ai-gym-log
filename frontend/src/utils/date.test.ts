import { describe, expect, it } from 'vitest';
import { formatDayMonth, localDate } from './date';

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
