import { weightSchema, type ExerciseStatus, type WorkoutExercise } from '@gym-log/shared';
import { useId, useState, type ReactNode } from 'react';
import { ExerciseFigure } from '../../../components/illustrations';
import { Button, Icon } from '../../../components/ui';
import { formatRest, formatWeight } from '../../../utils/labels';
import { useUpdateWorkoutExercise } from '../queries';
import { prepareSound } from '../signal';
import { useRestTimer } from '../timer';
import styles from './WorkoutExerciseItem.module.scss';

interface WorkoutExerciseItemProps {
  item: WorkoutExercise;
  open: boolean;
  onToggleOpen: () => void;
  onReplace: () => void;
}

/** An exercise of the workout: a tap marks it done, the arrow opens weight, rest and other actions. */
export function WorkoutExerciseItem({
  item,
  open,
  onToggleOpen,
  onReplace,
}: WorkoutExerciseItemProps) {
  const update = useUpdateWorkoutExercise();
  const startRest = useRestTimer((timer) => timer.start);
  const bodyId = useId();
  const done = item.status === 'done';
  const skipped = item.status === 'skipped';

  const rest = () => {
    prepareSound();
    startRest(item.restSeconds);
  };

  return (
    <li
      className={[styles.item, open && styles.open, styles[item.status]].filter(Boolean).join(' ')}
    >
      <div className={styles.row}>
        <button
          type="button"
          className={styles.mark}
          aria-pressed={done}
          onClick={() => update.mutate({ id: item.id, status: done ? 'pending' : 'done' })}
        >
          <Plate status={item.status} />
          <span className={styles.text}>
            <span className={styles.name}>{item.name}</span>
            <span className={styles.hint}>{skipped ? 'Пропущено' : item.hint}</span>
          </span>
          {item.weightKg !== null && !open && (
            <span className={styles.weight}>{formatWeight(item.weightKg)}</span>
          )}
        </button>
        <button
          type="button"
          className={styles.expand}
          aria-expanded={open}
          aria-controls={open ? bodyId : undefined}
          aria-label={`${open ? 'Свернуть' : 'Развернуть'}: ${item.name}`}
          onClick={onToggleOpen}
        >
          <Icon name={open ? 'up' : 'down'} />
        </button>
      </div>

      {open && (
        <div id={bodyId} className={styles.body}>
          {item.replacedName && (
            <p className={styles.replaced}>Замена на сегодня, по программе: {item.replacedName}</p>
          )}
          <div className={styles.details}>
            <WeightField key={item.exercise.id} item={item} />
            <ExerciseFigure exercise={item.exercise} className={styles.figure} />
          </div>
          <div className={styles.actions}>
            <Button variant="day" className={styles.rest} onClick={rest}>
              <Icon name="clock" />
              Отдых {formatRest(item.restSeconds)}
            </Button>
            <Button onClick={onReplace}>
              <Icon name="swap" />
              Заменить
            </Button>
            <Button
              onClick={() =>
                update.mutate({ id: item.id, status: skipped ? 'pending' : 'skipped' })
              }
            >
              <Icon name={skipped ? 'undo' : 'skip'} />
              {skipped ? 'Вернуть' : 'Пропустить'}
            </Button>
          </div>
          {update.error && (
            <p role="alert" className={styles.error}>
              {update.error.message}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

/** The weight is saved when the field loses focus or on «Готово» of the keyboard. */
function WeightField({ item }: { item: WorkoutExercise }) {
  const update = useUpdateWorkoutExercise();
  const [value, setValue] = useState(
    item.weightKg === null ? '' : String(item.weightKg).replace('.', ','),
  );
  const [error, setError] = useState<string>();
  const id = useId();

  const save = () => {
    const text = value.trim().replace(',', '.');
    const parsed =
      text === '' ? { success: true as const, data: null } : weightSchema.safeParse(Number(text));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    if (parsed.data !== item.weightKg) update.mutate({ id: item.id, weightKg: parsed.data });
  };

  return (
    <div className={styles.weightField}>
      <label htmlFor={id}>Рабочий вес</label>
      <span className={styles.input}>
        <input
          id={id}
          inputMode="decimal"
          enterKeyHint="done"
          autoComplete="off"
          placeholder="0"
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-note`}
          onChange={(event) => setValue(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
        />
        <span>кг</span>
      </span>
      <p
        id={`${id}-note`}
        className={error ? styles.error : styles.last}
        role={error ? 'alert' : undefined}
      >
        {error ??
          (item.lastWeightKg !== null && `в прошлый раз: ${formatWeight(item.lastWeightKg)}`)}
      </p>
    </div>
  );
}

const plates: Record<ExerciseStatus, ReactNode> = {
  pending: (
    <>
      <circle cx="18" cy="18" r="16.75" fill="none" stroke="var(--outline)" strokeWidth="2.5" />
      <circle cx="18" cy="18" r="4" fill="none" stroke="var(--outline)" strokeWidth="2" />
    </>
  ),
  done: (
    <>
      <circle cx="18" cy="18" r="18" fill="var(--day)" />
      <circle
        cx="18"
        cy="18"
        r="13.5"
        fill="none"
        stroke="var(--on-day)"
        strokeOpacity=".3"
        strokeWidth="1.5"
      />
      <path
        d="m12 18.5 4.2 4.2 8-8.6"
        fill="none"
        stroke="var(--on-day)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  skipped: (
    <>
      <circle
        cx="18"
        cy="18"
        r="16.75"
        fill="none"
        stroke="var(--outline)"
        strokeWidth="2.5"
        strokeDasharray="5 4.56"
      />
      <path d="M12 18h12" fill="none" stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
};

/** A weight plate that shows the state of the exercise. */
function Plate({ status }: { status: ExerciseStatus }) {
  return (
    <svg className={styles.plate} viewBox="0 0 36 36" aria-hidden="true">
      {plates[status]}
    </svg>
  );
}
