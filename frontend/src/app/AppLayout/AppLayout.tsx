import { Outlet } from 'react-router';
import { BottomNav } from '../../components/ui';
import styles from './AppLayout.module.scss';

export function AppLayout() {
  return (
    <div className={styles.layout}>
      <main>
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
