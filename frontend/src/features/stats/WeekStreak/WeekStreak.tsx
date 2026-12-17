import type { Week } from '@gym-log/shared';
import type { CSSProperties } from 'react';
import { formatShortDate } from '../../../utils/date';
import { plural, workoutWords } from '../../../utils/labels';
import styles from './WeekStreak.module.scss';

interface WeekStreakProps {
  streak: number;
  weeks: Week[];
  goal: number;
}

/** The streak and the last weeks: a column of dots per week, one dot for each workout of the goal. */
export function WeekStreak({ streak, weeks, goal }: WeekStreakProps) {
  // Big goals make tall columns, so their dots are smaller.
  const size = { '--dot': goal > 4 ? '18px' : '26px' } as CSSProperties;

  return (
    <section className={styles.streak}>
      <h2 className={styles.value}>
        {/* The spaces keep the words apart for screen readers. */}
        <strong>{streak}</strong>{' '}
        <span>
          {plural(streak, ['неделю', 'недели', 'недель'])} подряд <br /> цель выполнена
        </span>
      </h2>
      <ul className={styles.weeks} aria-label="Тренировки по неделям" style={size}>
        {weeks.map(({ start, count }) => (
          <li key={start}>
            {Array.from({ length: goal }, (_, index) => (
              <i key={index} className={goal - index <= count ? styles.on : undefined} />
            ))}
            <span aria-hidden="true">{formatShortDate(start)}</span>
            <span className={styles.hidden}>
              Неделя с {formatShortDate(start)}: {count} из {goal}
            </span>
          </li>
        ))}
      </ul>
      <p className={styles.goal}>
        Цель: {goal} {plural(goal, workoutWords)} в неделю
      </p>
    </section>
  );
}
