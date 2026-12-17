import { statsQuerySchema, statsSchema } from '@gym-log/shared';
import type { App } from '../../app';
import { getStats } from './stats.service';

export function statsRoutes(app: App) {
  app.get(
    '/stats',
    { schema: { querystring: statsQuerySchema, response: { 200: statsSchema } } },
    (request) => getStats(app.prisma, request.user.sub, request.query.date),
  );
}
