import { useState } from 'react';
import { ExerciseFigure } from '../../../components/illustrations';
import { ListRow, Modal, QueryState } from '../../../components/ui';
import { filterExercises, useExercises } from '../../exercises';
import { listMuscles } from '../../../utils/labels';
import styles from './ExercisePicker.module.scss';

interface ExercisePickerProps {
  open: boolean;
  title: string;
  description?: string;
  onPick: (exerciseId: string) => void;
  onClose: () => void;
}

/** A sheet with the exercise library and search. Used to add an exercise to a day. */
export function ExercisePicker({ open, title, description, onPick, onClose }: ExercisePickerProps) {
  const exercises = useExercises();
  const [search, setSearch] = useState('');

  return (
    <Modal open={open} title={title} description={description} onClose={onClose}>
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
          const found = filterExercises(all, search, null);
          if (!found.length) return <p className={styles.nothing}>Ничего не нашлось</p>;
          return (
            <ul>
              {found.map((exercise) => (
                <li key={exercise.id}>
                  <ListRow
                    leading={<ExerciseFigure exercise={exercise} className={styles.thumb} />}
                    title={exercise.name}
                    subtitle={listMuscles(exercise.primaryMuscles)}
                    trailing={
                      <button
                        type="button"
                        className={styles.pick}
                        aria-label={`Выбрать: ${exercise.name}`}
                        onClick={() => onPick(exercise.id)}
                      >
                        Выбрать
                      </button>
                    }
                  />
                </li>
              ))}
            </ul>
          );
        }}
      </QueryState>
    </Modal>
  );
}
