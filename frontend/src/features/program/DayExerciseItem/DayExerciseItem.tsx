import { hintSchema, restSecondsSchema, type DayExercise } from '@gym-log/shared';
import { useState, type ReactNode } from 'react';
import { Icon, Input } from '../../../components/ui';
import { formatRest } from '../../../utils/labels';
import styles from './DayExerciseItem.module.scss';

interface DayExerciseItemProps {
  item: DayExercise;
  handle: ReactNode;
  onSave: (change: { hint?: string; restSeconds?: number }) => void;
  onRemove: () => void;
}

/** An exercise of a day. Opens to edit the hint and the rest; changes are saved when a field loses focus. */
export function DayExerciseItem({ item, handle, onSave, onRemove }: DayExerciseItemProps) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(item.hint);
  const [rest, setRest] = useState(String(item.restSeconds));
  const [errors, setErrors] = useState<{ hint?: string; rest?: string }>({});

  const saveHint = () => {
    const parsed = hintSchema.safeParse(hint);
    setErrors((e) => ({
      ...e,
      hint: parsed.success ? undefined : parsed.error.issues[0]?.message,
    }));
    if (parsed.success && parsed.data !== item.hint) onSave({ hint: parsed.data });
  };

  const saveRest = () => {
    const parsed = restSecondsSchema.safeParse(rest.trim() === '' ? NaN : Number(rest));
    setErrors((e) => ({
      ...e,
      rest: parsed.success ? undefined : parsed.error.issues[0]?.message,
    }));
    if (parsed.success && parsed.data !== item.restSeconds) onSave({ restSeconds: parsed.data });
  };

  const summary = `${item.hint ? `${item.hint}, ` : ''}отдых ${formatRest(item.restSeconds)}`;

  return (
    <div className={open ? styles.open : styles.item}>
      <div className={styles.row}>
        {handle}
        <div className={styles.text}>
          <span className={styles.name}>{item.exercise.name}</span>
          {!open && <span className={styles.summary}>{summary}</span>}
        </div>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-label={open ? `Свернуть: ${item.exercise.name}` : `Изменить: ${item.exercise.name}`}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'up' : 'down'} size={22} />
        </button>
      </div>
      {open && (
        <>
          <div className={styles.fields}>
            <Input
              label="Подсказка"
              value={hint}
              error={errors.hint}
              onChange={(event) => setHint(event.target.value)}
              onBlur={saveHint}
            />
            <Input
              label="Отдых, секунд"
              inputMode="numeric"
              value={rest}
              error={errors.rest}
              onChange={(event) => setRest(event.target.value)}
              onBlur={saveRest}
            />
          </div>
          <button type="button" className={styles.remove} onClick={onRemove}>
            Убрать из дня
          </button>
        </>
      )}
    </div>
  );
}
