import type { PrismaClient } from '../../lib/prisma';
import { exerciseLibrary } from './exercise-library';

/**
 * Creates or updates system exercises. Safe to run on every deploy, also after a failed one, so it
 * needs no transaction: the build servers of Vercel are far from the database, and 48 queries in a
 * row may not fit into the 5 seconds Prisma gives a transaction.
 */
export async function seedLibrary(prisma: PrismaClient) {
  await Promise.all(
    exerciseLibrary.map(({ slug, name, primary, secondary, equipment }) => {
      const data = {
        name,
        primaryMuscles: [...primary],
        secondaryMuscles: [...secondary],
        equipment,
      };
      return prisma.exercise.upsert({
        where: { slug },
        create: { slug, ...data },
        update: data,
      });
    }),
  );
  return exerciseLibrary.length;
}
