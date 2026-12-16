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
}

/** A row of a list: picture, two lines of text and an action. */
export function ListRow({ title, subtitle, leading, trailing, to }: ListRowProps) {
  const text = (
    <span className={styles.text}>
      <span className={styles.title}>{title}</span>
      {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
    </span>
  );

  return (
    <div className={styles.row}>
      {leading}
      {to ? (
        <Link to={to} className={styles.link}>
          {text}
          <span className={styles.arrow}>
            <Icon name="forward" />
          </span>
        </Link>
      ) : (
        text
      )}
      {trailing}
    </div>
  );
}
