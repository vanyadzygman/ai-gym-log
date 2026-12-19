import type { UseQueryResult } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { QueryState } from './QueryState';

const query = (state: Partial<UseQueryResult<string>>) =>
  ({
    isPending: false,
    isError: false,
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...state,
  }) as unknown as UseQueryResult<string>;

const show = (state: Partial<UseQueryResult<string>>) =>
  render(<QueryState query={query(state)}>{(data) => <p>{data}</p>}</QueryState>);

describe('QueryState', () => {
  it('shows a placeholder while loading', () => {
    show({ isPending: true, fetchStatus: 'fetching' });
    expect(screen.getByRole('status', { name: 'Загрузка' })).toBeInTheDocument();
  });

  it('says that there is no connection instead of loading forever', () => {
    show({ isPending: true, fetchStatus: 'paused' });
    expect(screen.getByRole('heading', { name: 'Нет сети' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('explains an error and loads again on request', async () => {
    const refetch = vi.fn();
    show({ isError: true, error: new Error('Сервер не ответил'), refetch });

    expect(screen.getByText('Сервер не ответил')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Попробовать ещё раз' }));
    expect(refetch).toHaveBeenCalled();
  });

  it('shows the data once it is there', () => {
    show({ data: 'Готово' });
    expect(screen.getByText('Готово')).toBeInTheDocument();
  });
});
