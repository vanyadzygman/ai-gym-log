import type { Stats } from '@gym-log/shared';
import { Link } from 'react-router';
import { EmptyState, PageHeader, QueryState, SettingsLink } from '../../components/ui';
import { useStats, WeekStreak } from '../../features/stats';
import { inMonth, localDate } from '../../utils/date';
import { plural, workoutWords } from '../../utils/labels';
import styles from './StatsPage.module.scss';

export function StatsPage() {
  const query = useStats();

  return (
    <>
      <PageHeader title="Статистика">
        <SettingsLink />
      </PageHeader>
      <QueryState query={query} skeleton="card">
        {(stats) =>
          stats.total > 0 ? <Numbers stats={stats} /> : <Empty goal={stats.weeklyGoal} />
        }
      </QueryState>
    </>
  );
}

function Numbers({ stats }: { stats: Stats }) {
  return (
    <>
      <WeekStreak streak={stats.streak} weeks={stats.weeks} goal={stats.weeklyGoal} />
      <section className={styles.totals}>
        <p>
          <strong>{stats.month}</strong>
          {plural(stats.month, workoutWords)} {inMonth(localDate())}
        </p>
        <p>
          <strong>{stats.total}</strong>
          {plural(stats.total, workoutWords)} за всё время
        </p>
      </section>
    </>
  );
}

function Empty({ goal }: { goal: number }) {
  return (
    <EmptyState title="Статистика появится после первой тренировки">
      <p>
        Цель — {goal} {plural(goal, workoutWords)} в неделю. По ней считается серия недель, изменить
        её можно в <Link to="/settings">настройках</Link>.
      </p>
    </EmptyState>
  );
}
