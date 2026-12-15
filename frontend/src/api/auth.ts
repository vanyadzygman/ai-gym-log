import { userSchema, type Credentials, type User } from '@gym-log/shared';
import { ApiError, command, request } from './client';

export const login = (credentials: Credentials) =>
  request(userSchema, 'POST', '/auth/login', credentials);

export const register = (credentials: Credentials) =>
  request(userSchema, 'POST', '/auth/register', credentials);

export const logout = () => command('POST', '/auth/logout');

/** Returns null when nobody is signed in: for the app it is a normal state, not a failure. */
export async function getCurrentUser(): Promise<User | null> {
  try {
    return await request(userSchema, 'GET', '/auth/me');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
