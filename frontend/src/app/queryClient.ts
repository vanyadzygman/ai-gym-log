import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/client';
import { sessionKey } from '../features/auth';

const isClientError = (error: Error) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500;

export function createQueryClient() {
  // An expired session can show up in any request. Forgetting the user opens the login screen.
  const onError = (error: Error) => {
    if (error instanceof ApiError && error.code === 'UNAUTHORIZED') {
      queryClient.setQueryData(sessionKey, null);
    }
  };

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: { retry: (failures, error) => !isClientError(error) && failures < 2 },
    },
  });

  return queryClient;
}
