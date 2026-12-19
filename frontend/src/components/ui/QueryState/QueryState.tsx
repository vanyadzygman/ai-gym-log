import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from '../Button';
import { EmptyState } from '../EmptyState';
import styles from './QueryState.module.scss';

/** Shape of the placeholder, close to the screen that is loading. */
type Skeleton = 'rows' | 'card' | 'grid';

interface QueryStateProps<T> {
  query: UseQueryResult<T>;
  skeleton?: Skeleton;
  children: (data: T) => ReactNode;
}

const blocks: Record<Skeleton, string[]> = {
  rows: ['row', 'row', 'row', 'row'],
  card: ['card', 'row', 'row'],
  grid: [...Array<string>(35).fill('cell'), 'row'],
};

/**
 * Shows a placeholder while data loads and a clear message with a retry button if it fails.
 * Without a connection the request waits for it, and the screen says so instead of loading forever.
 */
export function QueryState<T>({ query, skeleton = 'rows', children }: QueryStateProps<T>) {
  if (query.isPending && query.fetchStatus === 'paused') {
    return (
      <EmptyState title="Нет сети">
        <p>Данные загрузятся, когда связь вернётся</p>
      </EmptyState>
    );
  }

  if (query.isPending) {
    return (
      <div className={`${styles.skeleton} ${styles[skeleton]}`} role="status" aria-label="Загрузка">
        {blocks[skeleton].map((block, index) => (
          <span key={index} className={styles[block]} />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <EmptyState title="Не удалось загрузить">
        <p>{query.error.message}</p>
        <Button variant="accent" onClick={() => void query.refetch()}>
          Попробовать ещё раз
        </Button>
      </EmptyState>
    );
  }

  return children(query.data);
}
