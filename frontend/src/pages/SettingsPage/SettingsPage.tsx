import { Button, PageHeader } from '../../components/ui';
import { useLogout, useSession } from '../../features/auth';
import styles from './SettingsPage.module.scss';

export function SettingsPage() {
  const { data: user } = useSession();
  const logout = useLogout();

  return (
    <>
      <PageHeader title="Настройки" backTo="/stats" />
      <section className={styles.section}>
        <h2>Аккаунт</h2>
        <p>{user?.email}</p>
        <Button disabled={logout.isPending} onClick={() => logout.mutate()}>
          Выйти
        </Button>
        {logout.error && (
          <p role="alert" className={styles.error}>
            {logout.error.message}
          </p>
        )}
      </section>
    </>
  );
}
