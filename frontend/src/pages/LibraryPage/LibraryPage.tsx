import { muscleGroups, type MuscleGroup } from '@gym-log/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { ExerciseFigure } from '../../components/illustrations';
import { EmptyState, Icon, ListRow, PageHeader, QueryState } from '../../components/ui';
import { filterExercises, useExercises } from '../../features/exercises';
import { equipmentNames, groupNames, listMuscles } from '../../utils/labels';
import styles from './LibraryPage.module.scss';

const groups = Object.keys(muscleGroups) as MuscleGroup[];

export function LibraryPage() {
  const exercises = useExercises();
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState<MuscleGroup | null>(null);

  return (
    <>
      <PageHeader title="Упражнения">
        <Link to="/exercises/new" className={styles.own}>
          <Icon name="plus" />
          Своё
        </Link>
      </PageHeader>

      <label className={styles.search}>
        <Icon name="search" />
        <input
          type="search"
          placeholder="Найти упражнение"
          aria-label="Найти упражнение"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>

      <div className={styles.chips} role="group" aria-label="Группа мышц">
        <button type="button" aria-pressed={group === null} onClick={() => setGroup(null)}>
          Все
        </button>
        {groups.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={group === name}
            onClick={() => setGroup(name)}
          >
            {groupNames[name]}
          </button>
        ))}
      </div>

      <QueryState query={exercises}>
        {(all) => {
          const found = filterExercises(all, search, group);
          if (!found.length) {
            return (
              <EmptyState title="Ничего не нашлось">
                <Link to="/exercises/new" className={styles.create}>
                  Создать своё упражнение
                </Link>
              </EmptyState>
            );
          }
          return (
            <ul aria-label="Упражнения">
              {found.map((exercise) => (
                <li key={exercise.id}>
                  <ListRow
                    leading={<ExerciseFigure exercise={exercise} className={styles.thumb} />}
                    title={exercise.name}
                    subtitle={`${listMuscles(exercise.primaryMuscles)}. ${equipmentNames[exercise.equipment]}`}
                    to={`/exercises/${exercise.id}`}
                  />
                </li>
              ))}
            </ul>
          );
        }}
      </QueryState>
    </>
  );
}
