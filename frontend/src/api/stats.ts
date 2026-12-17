import { statsSchema } from '@gym-log/shared';
import { request } from './client';

/** `today` is the date on the phone: the month and the current week depend on it. */
export const getStats = (today: string) => request(statsSchema, 'GET', `/stats?date=${today}`);
