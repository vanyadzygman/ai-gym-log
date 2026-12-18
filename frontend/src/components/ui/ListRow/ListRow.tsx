import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from '../Icon';
import styles from './ListRow.module.scss';

interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Picture or control before the text: a drag handle, a thumbnail. */
  leading?: ReactNode;
  /** Controls after the text. */
  trailing?: ReactNode;
  /** Makes the text and the arrow a link to this address. */
  to?: string;
  /** Makes the text and the arrow a button. */
  onClick?: () => void;
}

/** A row of a list: picture, two lines of text and an action. */
export function ListRow({ title, subtitle, leading, trailing, to, onClick }: ListRowProps) {
  const text = (
    <span className={styles.text}>
      <span className={styles.title}>{title}</span>
      {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
    </span>
  );

  const arrow = (
    <span className={styles.arrow}>
      <Icon name="forward" />
    </span>
  );

  return (
    <div className={styles.row}>
      {leading}
      {to && (
        <Link to={to} className={styles.link} viewTransition>
          {text}
          {arrow}
        </Link>
      )}
      {onClick && (
        <button type="button" className={styles.link} onClick={onClick}>
          {text}
          {arrow}
        </button>
      )}
      {!to && !onClick && text}
      {trailing}
    </div>
  );
}
