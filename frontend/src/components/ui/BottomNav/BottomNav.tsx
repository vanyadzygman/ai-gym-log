import { NavLink, useLocation } from 'react-router';
import { Icon, type IconName } from '../Icon';
import styles from './BottomNav.module.scss';

interface Item {
  to: string;
  icon: IconName;
  label: string;
  /** Another screen of the same section: settings are opened from the stats. */
  nested?: string;
}

const items: Item[] = [
  { to: '/', icon: 'home', label: 'Главная' },
  { to: '/program', icon: 'program', label: 'Программа' },
  { to: '/exercises', icon: 'exercises', label: 'Упражнения' },
  { to: '/calendar', icon: 'calendar', label: 'Календарь' },
  { to: '/stats', icon: 'stats', label: 'Статистика', nested: '/settings' },
];

export function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className={styles.nav} aria-label="Разделы">
      {items.map(({ to, icon, label, nested }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          viewTransition
          className={({ isActive }) =>
            isActive || (nested && pathname.startsWith(nested))
              ? `${styles.item} ${styles.active}`
              : styles.item
          }
        >
          <Icon name={icon} size={26} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
