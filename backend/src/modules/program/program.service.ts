import { randomUUID } from 'node:crypto';
import type { Prisma } from '../../../generated/prisma/client';
import { starterProgram } from './starter-program';

/** Gives a new user the starter program. Must run in the same transaction as the user creation. */
export async function createStarterProgram(tx: Prisma.TransactionClient, userId: string) {
  const slugs = starterProgram.flatMap((day) => day.exercises.map(({ slug }) => slug));
  const library = await tx.exercise.findMany({
    where: { slug: { in: slugs } },
    select: { id: true, slug: true },
  });
  const idBySlug = new Map(library.map(({ id, slug }) => [slug, id]));

  const days = starterProgram.map((day, position) => ({ ...day, id: randomUUID(), position }));

  await tx.workoutDay.createMany({
    data: days.map(({ id, position, name, color, cover }) => ({
      id,
      userId,
      position,
      name,
      color,
      cover,
    })),
  });

  await tx.dayExercise.createMany({
    data: days.flatMap((day) =>
      day.exercises.map(({ slug, hint, restSeconds }, position) => {
        const exerciseId = idBySlug.get(slug);
        if (!exerciseId) throw new Error(`Exercise "${slug}" is missing, run the database seed`);
        return { dayId: day.id, exerciseId, position, hint, restSeconds };
      }),
    ),
  });
}
