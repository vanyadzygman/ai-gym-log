import type { ComponentProps, ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon, type IconName } from '../Icon';
import styles from './PageHeader.module.scss';

interface PageHeaderProps {
  /** Leave empty when the screen shows its own big title below. */
  title?: string;
  /** Address of the parent screen. Shows the back button. */
  backTo?: string;
  /** Name and icon of the back button when it does more than go back, like hiding a workout. */
  back?: { label: string; icon: IconName };
  /** Buttons on the right side. */
  children?: ReactNode;
}

export function PageHeader({
  title,
  backTo,
  back = { label: 'Назад', icon: 'back' },
  children,
}: PageHeaderProps) {
  return (
    <header className={styles.header}>
      {backTo && (
        <Link to={backTo} className={styles.action} aria-label={back.label} viewTransition>
          <Icon name={back.icon} size={26} />
        </Link>
      )}
      {title ? <h1>{title}</h1> : <span className={styles.spacer} />}
      {children}
    </header>
  );
}

export function SettingsLink() {
  return (
    <Link to="/settings" className={styles.action} aria-label="Настройки" viewTransition>
      <Icon name="settings" />
    </Link>
  );
}

interface HeaderButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  label: string;
  icon: IconName;
}

/** An icon button on the right side of the header. */
export function HeaderButton({ label, icon, ...props }: HeaderButtonProps) {
  return (
    <button type="button" className={styles.action} aria-label={label} {...props}>
      <Icon name={icon} size={26} />
    </button>
  );
}
