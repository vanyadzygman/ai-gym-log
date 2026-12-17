import type { Workout, WorkoutExercise } from '@gym-log/shared';
import { Navigate, useParams } from 'react-router';
import { PageHeader, QueryState } from '../../components/ui';
import { useWorkout } from '../../features/history';
import { Plate } from '../../features/workouts';
import { formatDayMonth, formatDuration, monthOf } from '../../utils/date';
import { dayStyle } from '../../utils/day';
import { formatWeight } from '../../utils/labels';
import styles from './HistoryDayPage.module.scss';

/** What was done in one finished workout: marks, weights and the note. */
export function HistoryDayPage() {
  const { workoutId = '' } = useParams();
  const query = useWorkout(workoutId);

  return (
    <QueryState query={query}>
      {(workout) =>
        workout.finishedAt ? (
          <History workout={workout} finishedAt={workout.finishedAt} />
        ) : (
          <Navigate to="/workout" replace />
        )
      }
    </QueryState>
  );
}

function History({ workout, finishedAt }: { workout: Workout; finishedAt: string }) {
  const done = workout.exercises.filter(({ status }) => status === 'done').length;
  const calendar = `/calendar?month=${monthOf(workout.date)}&date=${workout.date}`;

  return (
    <div style={dayStyle(workout.dayColor)}>
      <PageHeader title={formatDayMonth(workout.date)} backTo={calendar} />
      <p className={styles.facts}>
        {workout.dayName}. Выполнено {done} из {workout.exercises.length} за{' '}
        {formatDuration(workout.startedAt, finishedAt)}
      </p>
      <ul>
        {workout.exercises.map((item) => (
          <li key={item.id} className={styles.row}>
            <Plate status={item.status} className={styles.plate} />
            <span className={styles.text}>
              <span className={styles.name}>
                {item.status === 'done' && <span className={styles.hidden}>Выполнено: </span>}
                {item.name}
              </span>
              <span className={styles.hint}>{details(item)}</span>
            </span>
            {item.weightKg !== null && item.status !== 'skipped' && (
              <span className={styles.weight}>{formatWeight(item.weightKg)}</span>
            )}
          </li>
        ))}
      </ul>
      {workout.note && (
        <section className={styles.note}>
          <h2>Заметка</h2>
          <p>{workout.note}</p>
        </section>
      )}
    </div>
  );
}

function details({ status, replacedName, hint }: WorkoutExercise) {
  if (status === 'skipped') return 'Пропущено';
  if (replacedName) return `Вместо «${replacedName}»`;
  return hint;
}
