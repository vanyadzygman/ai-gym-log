import type { Exercise } from '@gym-log/shared';
import { useState } from 'react';
import { ExerciseFigure } from '../../../components/illustrations';
import { ListRow, Modal, QueryState } from '../../../components/ui';
import { equipmentNames, listMuscles } from '../../../utils/labels';
import { filterExercises, useExercises } from '../queries';
import styles from './ExercisePicker.module.scss';

interface ExercisePickerProps {
  open: boolean;
  title: string;
  description?: string;
  /** Exercises not to offer, for example the ones already in the workout. */
  excludeIds?: string[];
  /** Offered first while the search is empty, under their own heading. */
  suggest?: { title: string; pick: (exercises: Exercise[]) => Exercise[] };
  onPick: (exerciseId: string) => void;
  onClose: () => void;
}

const describe = ({ primaryMuscles, equipment }: Exercise) =>
  equipment === 'other'
    ? listMuscles(primaryMuscles)
    : `${listMuscles(primaryMuscles)}. ${equipmentNames[equipment]}`;

/** A sheet with the exercise library and search: to add an exercise to a day or to replace one. */
export function ExercisePicker({
  open,
  title,
  description,
  excludeIds = [],
  suggest,
  onPick,
  onClose,
}: ExercisePickerProps) {
  const exercises = useExercises();
  const [search, setSearch] = useState('');

  const close = () => {
    setSearch('');
    onClose();
  };

  return (
    <Modal open={open} title={title} description={description} onClose={close}>
      <label className={styles.search}>
        <span className={styles.hidden}>Найти упражнение</span>
        <input
          type="search"
          placeholder="Найти упражнение"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <QueryState query={exercises}>
        {(all) => {
          const offered = all.filter(({ id }) => !excludeIds.includes(id));
          const suggested = suggest && !search.trim() ? suggest.pick(offered) : [];
          const found = suggested.length ? suggested : filterExercises(offered, search, null);
          if (!found.length) return <p className={styles.nothing}>Ничего не нашлось</p>;

          return (
            <>
              {suggested.length > 0 && <h3 className={styles.heading}>{suggest?.title}</h3>}
              <ul>
                {found.map((exercise) => (
                  <li key={exercise.id}>
                    <ListRow
                      leading={<ExerciseFigure exercise={exercise} className={styles.thumb} />}
                      title={exercise.name}
                      subtitle={describe(exercise)}
                      trailing={
                        <button
                          type="button"
                          className={styles.pick}
                          aria-label={`Выбрать: ${exercise.name}`}
                          onClick={() => {
                            setSearch('');
                            onPick(exercise.id);
                          }}
                        >
                          Выбрать
                        </button>
                      }
                    />
                  </li>
                ))}
              </ul>
            </>
          );
        }}
      </QueryState>
    </Modal>
  );
}
