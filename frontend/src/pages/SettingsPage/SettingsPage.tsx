import type { UpdateSettings, User } from '@gym-log/shared';
import { useId } from 'react';
import { Button, PageHeader } from '../../components/ui';
import { useLogout, useSession } from '../../features/auth';
import { GoalStepper, ThemePicker, useUpdateSettings } from '../../features/settings';
import styles from './SettingsPage.module.scss';

export function SettingsPage() {
  const { data: user } = useSession();

  return (
    <>
      <PageHeader title="Настройки" backTo="/stats" />
      {user && <Settings user={user} />}
    </>
  );
}

function Settings({ user }: { user: User }) {
  const update = useUpdateSettings();
  const logout = useLogout();
  const goalId = useId();
  const change = (settings: UpdateSettings) => update.mutate(settings);

  return (
    <div className={styles.settings}>
      <section>
        <ThemePicker value={user.theme} onChange={(theme) => change({ theme })} />
      </section>
      <section>
        <h2 id={goalId}>Цель на неделю</h2>
        <GoalStepper
          value={user.weeklyGoal}
          labelledBy={goalId}
          onChange={(weeklyGoal) => change({ weeklyGoal })}
        />
        <p>По этой цели считается серия недель.</p>
        {update.error && (
          <p role="alert" className={styles.error}>
            {update.error.message}
          </p>
        )}
      </section>
      <section>
        <h2>Аккаунт</h2>
        <p>{user.email}</p>
        <Button disabled={logout.isPending} onClick={() => logout.mutate()}>
          Выйти
        </Button>
        {logout.error && (
          <p role="alert" className={styles.error}>
            {logout.error.message}
          </p>
        )}
      </section>
    </div>
  );
}
