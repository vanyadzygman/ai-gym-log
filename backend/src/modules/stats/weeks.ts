/** Number of weeks the stats screen shows, the current one included. */
export const SHOWN_WEEKS = 8;

const DAY_MS = 24 * 60 * 60 * 1000;

const parse = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (date: Date) => date.toISOString().slice(0, 10);

export const addDays = (date: string, days: number) =>
  format(new Date(parse(date).getTime() + days * DAY_MS));

/** Monday of the week the date belongs to. */
export function weekStart(date: string) {
  const fromMonday = (parse(date).getUTCDay() + 6) % 7;
  return addDays(date, -fromMonday);
}

/**
 * Counts finished workouts by month, by week and in total.
 * The streak goes back from the current week; the current week only adds to it, so a week
 * that is not over yet does not break the streak.
 */
export function summarize(perDate: { date: string; count: number }[], today: string, goal: number) {
  const perWeek = new Map<string, number>();
  const month = today.slice(0, 7);
  let total = 0;
  let inMonth = 0;

  for (const { date, count } of perDate) {
    const week = weekStart(date);
    perWeek.set(week, (perWeek.get(week) ?? 0) + count);
    total += count;
    if (date.startsWith(month)) inMonth += count;
  }

  const count = (week: string) => perWeek.get(week) ?? 0;
  const current = weekStart(today);

  let streak = count(current) >= goal ? 1 : 0;
  for (let week = addDays(current, -7); count(week) >= goal; week = addDays(week, -7)) streak++;

  const weeks = Array.from({ length: SHOWN_WEEKS }, (_, index) => {
    const start = addDays(current, (index - SHOWN_WEEKS + 1) * 7);
    return { start, count: count(start) };
  });

  return { month: inMonth, total, streak, weeks };
}
