import type { Credentials, User } from '@gym-log/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../../api/auth';

export const sessionKey = ['session'];

/** The signed-in user, or null for a guest. */
export const useSession = () =>
  useQuery({ queryKey: sessionKey, queryFn: api.getCurrentUser, staleTime: Infinity });

function useSignIn(signIn: (credentials: Credentials) => Promise<User>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signIn,
    onSuccess: (user) => queryClient.setQueryData(sessionKey, user),
  });
}

export const useLogin = () => useSignIn(api.login);
export const useRegister = () => useSignIn(api.register);

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      // Nothing of this user may be left for the next one on the same phone.
      queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== sessionKey[0] });
      queryClient.setQueryData(sessionKey, null);
    },
  });
}
