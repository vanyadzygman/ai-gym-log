import type { User } from '@gym-log/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { vi } from 'vitest';
import { createQueryClient } from '../app/queryClient';
import { routes } from '../app/routes';

export const testUser: User = {
  id: '0193c0de-0000-7000-8000-000000000001',
  email: 'alex@example.com',
  theme: 'dark',
  weeklyGoal: 3,
};

type Reply = [status: number, body?: unknown];
/** A fixed reply, or a function for a reply that changes during the test. */
type FakeReply = Reply | (() => Reply);

export const errorReply = (status: number, code: string, message: string): Reply => [
  status,
  { error: { code, message } },
];

export const guest = errorReply(401, 'UNAUTHORIZED', 'Войдите в аккаунт');

/**
 * Opens the whole app at the given address with a fake API.
 * Keys of replies look like "GET /api/auth/me". By default the user is signed in.
 */
export function renderApp(path: string, replies: Record<string, FakeReply> = {}) {
  const all: Record<string, FakeReply> = { 'GET /api/auth/me': [200, testUser], ...replies };

  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${url}`;
    const reply = all[key];
    if (!reply) return Promise.reject(new Error(`No fake reply for ${key}`));
    const [status, body] = typeof reply === 'function' ? reply() : reply;
    return Promise.resolve(new Response(body ? JSON.stringify(body) : null, { status }));
  });
  vi.stubGlobal('fetch', fetchMock);

  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </QueryClientProvider>,
  );

  return {
    /** Parsed body of the request with the given key, or undefined if it was not sent. */
    sentBody: (key: string): unknown => {
      const call = fetchMock.mock.calls.find(
        ([url, init]) => `${init?.method ?? 'GET'} ${url}` === key,
      );
      return call?.[1]?.body ? JSON.parse(call[1].body as string) : undefined;
    },
  };
}
