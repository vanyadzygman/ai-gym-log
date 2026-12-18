import type { Workout, WorkoutExercise } from '@gym-log/shared';
import { useId, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button, Modal, PageHeader, QueryState } from '../../components/ui';
import { ExercisePicker } from '../../features/exercises';
import {
  inProgress,
  RestTimer,
  sameMuscles,
  useCancelWorkout,
  useCurrentWorkout,
  useFinishWorkout,
  useReplaceWorkoutExercise,
  useUpdateNote,
  WorkoutExerciseItem,
} from '../../features/workouts';
import { dayStyle } from '../../utils/day';
import styles from './WorkoutPage.module.scss';

export function WorkoutPage() {
  const current = useCurrentWorkout();
  return (
    <QueryState query={current}>
      {(workout) => {
        // A just finished workout: the screen itself goes home with a message.
        if (workout?.finishedAt) return null;
        return inProgress(workout) ? (
          <WorkoutScreen workout={workout} />
        ) : (
          <Navigate to="/" replace />
        );
      }}
    </QueryState>
  );
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

function WorkoutScreen({ workout }: { workout: Workout }) {
  const navigate = useNavigate();
  const finish = useFinishWorkout();
  const cancel = useCancelWorkout();
  const replace = useReplaceWorkoutExercise();
  const [openId, setOpenId] = useState(
    () => workout.exercises.find(({ status }) => status === 'pending')?.id ?? null,
  );
  const [replacing, setReplacing] = useState<WorkoutExercise | null>(null);
  const [noting, setNoting] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const total = workout.exercises.length;
  const done = workout.exercises.filter(({ status }) => status === 'done').length;

  const finishWorkout = () =>
    finish.mutate(workout.id, {
      onSuccess: () =>
        void navigate('/', {
          replace: true,
          state: { finished: workout.dayName },
          viewTransition: true,
        }),
    });

  return (
    <div className={styles.page} style={dayStyle(workout.dayColor)}>
      <PageHeader
        title={workout.dayName}
        backTo="/"
        back={{ label: 'Свернуть тренировку', icon: 'down' }}
      >
        <button
          type="button"
          className={workout.note ? `${styles.noteButton} ${styles.noted}` : styles.noteButton}
          onClick={() => setNoting(true)}
        >
          Заметка
        </button>
      </PageHeader>

      <div className={styles.progress}>
        <div
          className={styles.track}
          role="progressbar"
          aria-label="Выполнено упражнений"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <div className={styles.fill} style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <p>
          {done} из {total}
        </p>
      </div>

      <ul className={styles.list}>
        {workout.exercises.map((item) => (
          <WorkoutExerciseItem
            key={item.id}
            item={item}
            open={openId === item.id}
            onToggleOpen={() => setOpenId(openId === item.id ? null : item.id)}
            onReplace={() => setReplacing(item)}
          />
        ))}
      </ul>

      <div className={styles.end}>
        <Button variant="day" wide disabled={finish.isPending} onClick={finishWorkout}>
          Завершить тренировку
        </Button>
        <button type="button" className={styles.cancel} onClick={() => setCancelling(true)}>
          Отменить тренировку
        </button>
        {finish.error && (
          <p role="alert" className={styles.error}>
            {finish.error.message}
          </p>
        )}
      </div>

      <ExercisePicker
        open={replacing !== null}
        title={replacing ? `Чем заменить ${lowerFirst(replacing.name)}?` : ''}
        description="Только в этой тренировке, программа не изменится"
        excludeIds={workout.exercises.map(({ exercise }) => exercise.id)}
        suggest={
          replacing
            ? { title: 'На те же мышцы', pick: (all) => sameMuscles(replacing.exercise, all) }
            : undefined
        }
        onClose={() => setReplacing(null)}
        onPick={(exerciseId) => {
          if (replacing) replace.mutate({ id: replacing.id, exerciseId });
          setReplacing(null);
        }}
      />

      <NoteSheet workout={workout} open={noting} onClose={() => setNoting(false)} />

      <Modal
        open={cancelling}
        title="Отменить тренировку?"
        description="Отметки и вес этой тренировки не сохранятся."
        onClose={() => setCancelling(false)}
      >
        <div className={styles.confirm}>
          <Button
            variant="danger"
            wide
            disabled={cancel.isPending}
            onClick={() => cancel.mutate(workout.id)}
          >
            Отменить тренировку
          </Button>
          <Button wide onClick={() => setCancelling(false)}>
            Продолжить
          </Button>
          {cancel.error && (
            <p role="alert" className={styles.error}>
              {cancel.error.message}
            </p>
          )}
        </div>
      </Modal>

      <RestTimer />
    </div>
  );
}

function NoteSheet({
  workout,
  open,
  onClose,
}: {
  workout: Workout;
  open: boolean;
  onClose: () => void;
}) {
  const save = useUpdateNote(workout.id);
  const [text, setText] = useState(workout.note ?? '');
  const id = useId();

  return (
    <Modal open={open} title="Заметка к тренировке" onClose={onClose}>
      <form
        className={styles.note}
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(text, { onSuccess: onClose });
        }}
      >
        <label htmlFor={id}>Самочувствие, что изменить в следующий раз</label>
        <textarea
          id={id}
          rows={4}
          maxLength={500}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        {save.error && <p role="alert">{save.error.message}</p>}
        <Button type="submit" variant="accent" wide disabled={save.isPending}>
          Сохранить
        </Button>
      </form>
    </Modal>
  );
}
