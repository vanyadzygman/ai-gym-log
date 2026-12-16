import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from '../Button';
import { EmptyState } from '../EmptyState';
import styles from './QueryState.module.scss';

interface QueryStateProps<T> {
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
}

/** Shows a placeholder while data loads and a clear message with a retry button if it fails. */
export function QueryState<T>({ query, children }: QueryStateProps<T>) {
  if (query.isPending) {
    return (
      <div className={styles.skeleton} role="status" aria-label="Загрузка">
        {[0, 1, 2, 3].map((row) => (
          <span key={row} />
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
