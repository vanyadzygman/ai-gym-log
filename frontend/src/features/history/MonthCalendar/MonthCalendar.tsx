import type { WorkoutSummary } from '@gym-log/shared';
import { formatDayMonth, monthDays } from '../../../utils/date';
import { dayStyle } from '../../../utils/day';
import styles from './MonthCalendar.module.scss';

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

interface MonthCalendarProps {
  month: string;
  workouts: WorkoutSummary[];
  today: string;
  selected?: string;
  onSelect: (date: string) => void;
}

/** A month from Monday. Days with workouts have the colour of the training day. */
export function MonthCalendar({ month, workouts, today, selected, onSelect }: MonthCalendarProps) {
  const { days, offset } = monthDays(month);
  const byDate = new Map<string, WorkoutSummary[]>();
  for (const workout of workouts)
    byDate.set(workout.date, [...(byDate.get(workout.date) ?? []), workout]);

  return (
    <div className={styles.month}>
      {weekdays.map((weekday) => (
        <span key={weekday} className={styles.weekday} aria-hidden="true">
          {weekday}
        </span>
      ))}
      {days.map((date, index) => {
        const done = byDate.get(date) ?? [];
        const classes = [
          styles.day,
          done.length > 0 && styles.trained,
          date === today && styles.today,
          date > today && styles.future,
          date === selected && styles.selected,
        ];
        const label = [
          formatDayMonth(date),
          date === today && 'сегодня',
          ...done.map(({ dayName }) => dayName),
        ];
        return (
          <button
            key={date}
            type="button"
            className={classes.filter(Boolean).join(' ')}
            style={{
              ...(done[0] && dayStyle(done[0].dayColor)),
              ...(index === 0 && { gridColumnStart: offset + 1 }),
            }}
            aria-label={label.filter(Boolean).join(', ')}
            aria-pressed={date === selected}
            onClick={() => onSelect(date)}
          >
            <span>{Number(date.slice(8))}</span>
          </button>
        );
      })}
    </div>
  );
}
