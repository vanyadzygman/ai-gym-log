import { updateSettingsSchema, userSchema } from '@gym-log/shared';
import type { App } from '../../app';
import { updateSettings } from './settings.service';

export function settingsRoutes(app: App) {
  app.patch(
    '/settings',
    { schema: { body: updateSettingsSchema, response: { 200: userSchema } } },
    (request) => updateSettings(app.prisma, request.user.sub, request.body),
  );
}
