import type { UpdateSettings, User } from '@gym-log/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../../api/settings';
import { sessionKey } from '../auth';
import { statsKey } from '../stats';

const settingsKey = ['settings'];

/**
 * Settings change on screen at once. Requests go one at a time in the order of taps,
 * so quick taps on «+» are saved in the right order.
 */
export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: settingsKey,
    scope: { id: 'settings' },
    mutationFn: api.updateSettings,
    onMutate: async (settings: UpdateSettings) => {
      await queryClient.cancelQueries({ queryKey: sessionKey });
      const before = queryClient.getQueryData<User | null>(sessionKey);
      if (before) queryClient.setQueryData(sessionKey, { ...before, ...settings });
      return { before };
    },
    onError: (_error, _settings, context) => {
      if (context?.before) queryClient.setQueryData(sessionKey, context.before);
    },
    onSuccess: (user) => {
      // Later taps are already on screen: only the answer to the last one may replace them.
      if (queryClient.isMutating({ mutationKey: settingsKey }) === 1) {
        queryClient.setQueryData(sessionKey, user);
      }
      // The streak is counted by the weekly goal.
      void queryClient.invalidateQueries({ queryKey: statsKey });
    },
  });
}
