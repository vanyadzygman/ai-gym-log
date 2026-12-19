import { monthSchema, type WorkoutSummary } from '@gym-log/shared';
import { Link, useSearchParams } from 'react-router';
import { DayCover } from '../../components/illustrations';
import { HeaderButton, Icon, PageHeader, QueryState } from '../../components/ui';
import { MonthCalendar, useMonth } from '../../features/history';
import { addMonths, formatDayMonth, formatMonth, localDate, monthOf } from '../../utils/date';
import { dayStyle } from '../../utils/day';
import styles from './CalendarPage.module.scss';

/** The month and the chosen date live in the address, so «back» from a workout returns here. */
export function CalendarPage() {
  const today = localDate();
  const [params, setParams] = useSearchParams();
  const month = monthSchema.safeParse(params.get('month')).data ?? monthOf(today);
  const date = params.get('date') ?? undefined;
  const query = useMonth(month);

  const show = (nextMonth: string, nextDate?: string) =>
    setParams(nextDate ? { month: nextMonth, date: nextDate } : { month: nextMonth }, {
      replace: true,
    });

  return (
    <>
      <PageHeader title={formatMonth(month)}>
        <HeaderButton
          label="Предыдущий месяц"
          icon="back"
          onClick={() => show(addMonths(month, -1))}
        />
        <HeaderButton
          label="Следующий месяц"
          icon="forward"
          disabled={month >= monthOf(today)}
          onClick={() => show(addMonths(month, 1))}
        />
      </PageHeader>
      <QueryState query={query} skeleton="grid">
        {(workouts) => (
          <Month
            month={month}
            // While the next month loads, the previous one is still in the data.
            workouts={query.isPlaceholderData ? [] : workouts}
            loading={query.isPlaceholderData}
            today={today}
            selected={date}
            onSelect={(selected) => show(month, selected)}
          />
        )}
      </QueryState>
    </>
  );
}

interface MonthProps {
  month: string;
  workouts: WorkoutSummary[];
  loading: boolean;
  today: string;
  selected?: string;
  onSelect: (date: string) => void;
}

function Month({ month, workouts, loading, today, selected, onSelect }: MonthProps) {
  // Without a chosen date the latest workout of the month is shown.
  const date = selected ?? workouts.at(-1)?.date;
  const chosen = workouts.filter((workout) => workout.date === date);
  const days = new Map(workouts.map(({ dayName, dayColor }) => [dayName, dayColor]));

  return (
    <>
      <MonthCalendar
        month={month}
        workouts={workouts}
        today={today}
        selected={date}
        onSelect={onSelect}
      />
      {days.size > 0 && (
        <ul className={styles.legend} aria-label="Дни программы">
          {[...days].map(([name, color]) => (
            <li key={name} style={dayStyle(color)}>
              {name}
            </li>
          ))}
        </ul>
      )}
      {!loading && workouts.length === 0 && !date && (
        <p className={styles.nothing}>В этом месяце тренировок нет</p>
      )}
      {!loading && date && chosen.length === 0 && (
        <p className={styles.nothing}>{formatDayMonth(date)}: тренировок нет</p>
      )}
      {chosen.map((workout) => (
        <Link
          key={workout.id}
          to={`/calendar/${workout.id}`}
          viewTransition
          className={styles.summary}
          style={dayStyle(workout.dayColor)}
        >
          <DayCover cover={workout.dayCover} variant="thumb" className={styles.thumb} />
          <span className={styles.text}>
            <span className={styles.title}>
              {workout.dayName}, {formatDayMonth(workout.date)}
            </span>
            <span className={styles.subtitle}>
              Выполнено {workout.done} из {workout.total}
            </span>
          </span>
          <span className={styles.arrow}>
            <Icon name="forward" />
          </span>
        </Link>
      ))}
    </>
  );
}
