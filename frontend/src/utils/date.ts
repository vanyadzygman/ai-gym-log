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

/** The month of a date: `2026-12-17` → `2026-12`. */
export const monthOf = (date: string) => date.slice(0, 7);

/** `2026-12`, 1 → `2027-01` */
export function addMonths(month: string, count: number) {
  const date = parse(`${month}-01`);
  date.setMonth(date.getMonth() + count);
  return monthOf(localDate(date));
}

/** All dates of a month and how many days of the first week belong to the previous month. */
export function monthDays(month: string) {
  const first = parse(`${month}-01`);
  const days: string[] = [];
  for (const date = new Date(first); date.getMonth() === first.getMonth();) {
    days.push(localDate(date));
    date.setDate(date.getDate() + 1);
  }
  return { days, offset: (first.getDay() + 6) % 7 };
}

/** `2026-12` → «Декабрь 2026» */
export function formatMonth(month: string) {
  const date = parse(`${month}-01`);
  const name = new Intl.DateTimeFormat('ru', { month: 'long' }).format(date);
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${date.getFullYear()}`;
}

const monthsIn = [
  'январе',
  'феврале',
  'марте',
  'апреле',
  'мае',
  'июне',
  'июле',
  'августе',
  'сентябре',
  'октябре',
  'ноябре',
  'декабре',
];

/** `2026-12-17` → «в декабре» */
export const inMonth = (date: string) => `в ${monthsIn[parse(date).getMonth()]}`;

/** `2026-10-19` → «19.10» */
export function formatShortDate(value: string) {
  const date = parse(value);
  return `${date.getDate()}.${pad(date.getMonth() + 1)}`;
}

/** Time between two moments: «1 ч 12 мин», «45 мин». */
export function formatDuration(from: string, to: string) {
  const minutes = Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours} ч ${minutes % 60} мин` : `${minutes} мин`;
}
