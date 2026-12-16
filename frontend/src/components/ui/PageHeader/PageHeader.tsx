import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from '../Icon';
import styles from './PageHeader.module.scss';

interface PageHeaderProps {
  /** Leave empty when the screen shows its own big title below. */
  title?: string;
  /** Address of the parent screen. Shows the back button. */
  backTo?: string;
  /** Buttons on the right side. */
  children?: ReactNode;
}

export function PageHeader({ title, backTo, children }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      {backTo && (
        <Link to={backTo} className={styles.action} aria-label="Назад">
          <Icon name="back" size={26} />
        </Link>
      )}
      {title ? <h1>{title}</h1> : <span className={styles.spacer} />}
      {children}
    </header>
  );
}

export function SettingsLink() {
  return (
    <Link to="/settings" className={styles.action} aria-label="Настройки">
      <Icon name="settings" />
    </Link>
  );
}
