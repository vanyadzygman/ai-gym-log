import { MAX_DAYS } from '@gym-log/shared';
import { useNavigate } from 'react-router';
import { DayCover } from '../../components/illustrations';
import { Button, Icon, ListRow, PageHeader, QueryState, SortableList } from '../../components/ui';
import { useAddDay, useProgram, useReorderDays } from '../../features/program';
import { dayStyle } from '../../utils/day';
import { plural } from '../../utils/labels';
import styles from './ProgramPage.module.scss';

const exercisesWord: [string, string, string] = ['упражнение', 'упражнения', 'упражнений'];

export function ProgramPage() {
  const program = useProgram();
  const reorder = useReorderDays();
  const addDay = useAddDay();
  const navigate = useNavigate();

  const add = () =>
    addDay.mutate(undefined, {
      onSuccess: (days) => {
        const added = days.at(-1);
        if (added) void navigate(`/program/${added.id}`);
      },
    });

  return (
    <>
      <PageHeader title="Программа" />
      <QueryState query={program}>
        {(days) => (
          <>
            <SortableList
              label="Дни программы"
              items={days}
              itemName={(day) => day.name}
              onReorder={(ids) => reorder.mutate(ids)}
              renderItem={(day, handle) => (
                <div className={styles.day} style={dayStyle(day.color)}>
                  <ListRow
                    leading={
                      <>
                        {handle}
                        <DayCover cover={day.cover} variant="thumb" className={styles.thumb} />
                      </>
                    }
                    title={day.name}
                    subtitle={`${day.exercises.length} ${plural(day.exercises.length, exercisesWord)}`}
                    to={`/program/${day.id}`}
                  />
                </div>
              )}
            />
            <div className={styles.add}>
              <Button wide disabled={days.length >= MAX_DAYS || addDay.isPending} onClick={add}>
                <Icon name="plus" />
                Добавить день
              </Button>
            </div>
            {(reorder.error ?? addDay.error) && (
              <p role="alert" className={styles.error}>
                {(reorder.error ?? addDay.error)?.message}
              </p>
            )}
            <p className={styles.note}>
              Дни идут по кругу сверху вниз.{' '}
              {days.length < MAX_DAYS
                ? `Можно добавить ещё ${MAX_DAYS - days.length}.`
                : `Это максимум: ${MAX_DAYS} дней.`}
            </p>
          </>
        )}
      </QueryState>
    </>
  );
}
