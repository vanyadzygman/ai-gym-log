import type { UpdateSettings } from '@gym-log/shared';
import type { PrismaClient } from '../../lib/prisma';
import { publicFields } from '../auth/auth.service';

/** Answers with the whole user, the same object as GET /api/auth/me. */
export const updateSettings = (prisma: PrismaClient, userId: string, data: UpdateSettings) =>
  prisma.user.update({ where: { id: userId }, data, select: publicFields });
