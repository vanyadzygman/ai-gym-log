import { Navigate, Outlet } from 'react-router';
import { Logo } from '../../../components/illustrations';
import { Button, EmptyState } from '../../../components/ui';
import { useSession } from '../session';
import styles from './SessionGate.module.scss';

/** Lets in only signed-in users or only guests, the others go to the screen meant for them. */
export function SessionGate({ allow }: { allow: 'user' | 'guest' }) {
  const session = useSession();

  if (session.isPending) {
    return (
      <div className={styles.splash} role="status" aria-label="Загрузка">
        <Logo />
      </div>
    );
  }

  if (session.isError) {
    return (
      <EmptyState title="Не удалось открыть приложение">
        <p>{session.error.message}</p>
        <Button variant="accent" onClick={() => void session.refetch()}>
          Попробовать ещё раз
        </Button>
      </EmptyState>
    );
  }

  if (allow === 'user' && !session.data) return <Navigate to="/login" replace />;
  if (allow === 'guest' && session.data) return <Navigate to="/" replace />;
  return <Outlet />;
}
