import type { NextWorkout, Workout, WorkoutDay } from '@gym-log/shared';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { DayCover } from '../../components/illustrations';
import {
  Button,
  EmptyState,
  ListRow,
  PageHeader,
  QueryState,
  SettingsLink,
} from '../../components/ui';
import { useProgram } from '../../features/program';
import {
  inProgress,
  useCurrentWorkout,
  useNextWorkout,
  useStartWorkout,
} from '../../features/workouts';
import { formatDayMonth } from '../../utils/date';
import { dayStyle } from '../../utils/day';
import { plural } from '../../utils/labels';
import styles from './HomePage.module.scss';

const exercisesWord: [string, string, string] = ['упражнение', 'упражнения', 'упражнений'];

export function HomePage() {
  const current = useCurrentWorkout();
  const program = useProgram();
  const next = useNextWorkout();
  const { state } = useLocation() as { state: { finished?: string } | null };

  return (
    <>
      <PageHeader title="Gym Log">
        <SettingsLink />
      </PageHeader>
      {state?.finished && (
        <p role="status" className={styles.saved}>
          Тренировка «{state.finished}» сохранена
        </p>
      )}
      <QueryState query={current} skeleton="card">
        {(workout) =>
          inProgress(workout) ? (
            <CurrentWorkout workout={workout} />
          ) : (
            <QueryState query={program} skeleton="card">
              {(days) => (
                <QueryState query={next} skeleton="card">
                  {(suggestion) => <NextWorkoutCard days={days} next={suggestion} />}
                </QueryState>
              )}
            </QueryState>
          )
        }
      </QueryState>
    </>
  );
}

function CurrentWorkout({ workout }: { workout: Workout }) {
  const done = workout.exercises.filter(({ status }) => status === 'done').length;
  return (
    <section className={styles.hero} style={dayStyle(workout.dayColor)}>
      <DayCover cover={workout.dayCover} />
      <div className={styles.body}>
        <p>Тренировка идёт</p>
        <h2>{workout.dayName}</h2>
        <p>
          Выполнено {done} из {workout.exercises.length}
        </p>
        <Link to="/workout" className={styles.action} viewTransition>
          Продолжить
        </Link>
      </div>
    </section>
  );
}

function NextWorkoutCard({ days, next }: { days: WorkoutDay[]; next: NextWorkout }) {
  const navigate = useNavigate();
  const start = useStartWorkout();
  const [chosenId, setChosenId] = useState<string | null>(null);

  const day = days.find(({ id }) => id === (chosenId ?? next.dayId)) ?? days[0];
  if (!day) {
    return (
      <EmptyState title="В программе нет дней">
        <Link to="/program">Открыть программу</Link>
      </EmptyState>
    );
  }

  const count = day.exercises.length;
  const lastTime = (id: string) => {
    const date = next.lastDates[id];
    return date ? `в прошлый раз ${formatDayMonth(date)}` : 'ещё не было';
  };

  return (
    <>
      <section className={styles.hero} style={dayStyle(day.color)}>
        <DayCover cover={day.cover} />
        <div className={styles.body}>
          <p>{day.id === next.dayId ? 'Следующая тренировка' : 'Выбранный день'}</p>
          <h2>{day.name}</h2>
          <p>{count ? `${count} ${plural(count, exercisesWord)}` : 'Пока нет упражнений'}</p>
          {count ? (
            <Button
              variant="ink"
              wide
              disabled={start.isPending}
              onClick={() =>
                start.mutate(day.id, {
                  onSuccess: () => void navigate('/workout', { viewTransition: true }),
                })
              }
            >
              Начать
            </Button>
          ) : (
            <Link to={`/program/${day.id}`} className={styles.action}>
              Добавить упражнения
            </Link>
          )}
          {start.error && (
            <p role="alert" className={styles.error}>
              {start.error.message}
            </p>
          )}
        </div>
      </section>

      {days.length > 1 && (
        <>
          <h2 className={styles.section}>Выбрать другой день</h2>
          <ul>
            {days
              .filter(({ id }) => id !== day.id)
              .map((other) => (
                <li key={other.id} style={dayStyle(other.color)}>
                  <ListRow
                    leading={
                      <DayCover cover={other.cover} variant="thumb" className={styles.thumb} />
                    }
                    title={other.name}
                    subtitle={lastTime(other.id)}
                    onClick={() => {
                      start.reset();
                      setChosenId(other.id);
                    }}
                  />
                </li>
              ))}
          </ul>
        </>
      )}
    </>
  );
}
