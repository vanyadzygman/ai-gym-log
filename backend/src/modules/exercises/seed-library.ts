import type { PrismaClient } from '../../lib/prisma';
import { exerciseLibrary } from './exercise-library';

/** Creates or updates system exercises. Safe to run on every deploy. */
export async function seedLibrary(prisma: PrismaClient) {
  await prisma.$transaction(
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
