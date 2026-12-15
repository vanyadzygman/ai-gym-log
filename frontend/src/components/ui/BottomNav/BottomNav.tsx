import { NavLink } from 'react-router';
import { Icon, type IconName } from '../Icon';
import styles from './BottomNav.module.scss';

const items: { to: string; icon: IconName; label: string }[] = [
  { to: '/', icon: 'home', label: 'Главная' },
  { to: '/program', icon: 'program', label: 'Программа' },
  { to: '/exercises', icon: 'exercises', label: 'Упражнения' },
  { to: '/calendar', icon: 'calendar', label: 'Календарь' },
  { to: '/stats', icon: 'stats', label: 'Статистика' },
];

export function BottomNav() {
  return (
    <nav className={styles.nav} aria-label="Разделы">
      {items.map(({ to, icon, label }) => (
        <NavLink key={to} to={to} end={to === '/'} className={styles.item}>
          <Icon name={icon} size={26} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
