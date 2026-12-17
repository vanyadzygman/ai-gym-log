import { userSchema, type UpdateSettings } from '@gym-log/shared';
import { request } from './client';

/** Answers with the whole user, the same as GET /api/auth/me. */
export const updateSettings = (settings: UpdateSettings) =>
  request(userSchema, 'PATCH', '/settings', settings);
