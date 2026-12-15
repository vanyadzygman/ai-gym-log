import { healthResponseSchema } from '@gym-log/shared';
import type { App } from '../../app';

export function healthRoutes(app: App) {
  app.get('/health', { schema: { response: { 200: healthResponseSchema } } }, () => ({
    status: 'ok' as const,
  }));
}
