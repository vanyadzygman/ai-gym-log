import type { ReactNode } from 'react';
import styles from './Card.module.scss';

export function Card({ children }: { children: ReactNode }) {
  return <section className={styles.card}>{children}</section>;
}
