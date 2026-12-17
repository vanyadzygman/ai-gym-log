import type { PrismaClient } from '../../lib/prisma';
import { summarize } from './weeks';

/** Stats are counted from finished workouts, nothing is stored. */
export async function getStats(prisma: PrismaClient, userId: string, today: string) {
  const [user, perDate] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { weeklyGoal: true } }),
    prisma.workoutSession.groupBy({
      by: ['date'],
      where: { userId, finishedAt: { not: null } },
      _count: { _all: true },
    }),
  ]);

  const counts = perDate.map(({ date, _count }) => ({
    date: date.toISOString().slice(0, 10),
    count: _count._all,
  }));
  return { ...summarize(counts, today, user.weeklyGoal), weeklyGoal: user.weeklyGoal };
}
