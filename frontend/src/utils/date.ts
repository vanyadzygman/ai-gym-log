const pad = (value: number) => String(value).padStart(2, '0');

/** The date on the user's phone as `2026-12-17`: a workout belongs to the day the user sees. */
export const localDate = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parse = (value: string) => {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/** «9 декабря», with the year when it is not the current one. */
export function formatDayMonth(value: string, today = new Date()) {
  const date = parse(value);
  return new Intl.DateTimeFormat('ru', {
    day: 'numeric',
    month: 'long',
    ...(date.getFullYear() !== today.getFullYear() && { year: 'numeric' }),
  }).format(date);
}
