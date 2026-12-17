import { useQuery } from '@tanstack/react-query';
import * as api from '../../api/stats';
import { localDate } from '../../utils/date';

export const statsKey = ['stats'];

export function useStats() {
  const today = localDate();
  return useQuery({ queryKey: [...statsKey, today], queryFn: () => api.getStats(today) });
}
