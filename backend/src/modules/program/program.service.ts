import { randomUUID } from 'node:crypto';
import {
  dayColorSchema,
  dayCoverSchema,
  MAX_DAYS,
  type AddDayExercise,
  type UpdateDay,
  type UpdateDayExercise,
} from '@gym-log/shared';
import type { Prisma } from '../../../generated/prisma/client';
import { AppError, notFound } from '../../lib/app-error';
import type { PrismaClient } from '../../lib/prisma';
import { exerciseFields, visibleTo } from '../exercises/exercises.service';
import { starterProgram } from './starter-program';

const DEFAULT_HINT = '4 × 10–12';
const DEFAULT_REST_SECONDS = 90;

const dayFields = {
  id: true,
  name: true,
  color: true,
  cover: true,
  exercises: {
    orderBy: { position: 'asc' },
    select: { id: true, hint: true, restSeconds: true, exercise: { select: exerciseFields } },
  },
} as const;

export const getProgram = (prisma: PrismaClient, userId: string) =>
  prisma.workoutDay.findMany({
    where: { userId },
    orderBy: { position: 'asc' },
    select: dayFields,
  });

async function findDay(prisma: PrismaClient, userId: string, dayId: string) {
  const day = await prisma.workoutDay.findFirst({ where: { id: dayId, userId } });
  if (!day) throw notFound('День не найден');
  return day;
}

async function findDayExercise(prisma: PrismaClient, userId: string, id: string) {
  const dayExercise = await prisma.dayExercise.findFirst({ where: { id, day: { userId } } });
  if (!dayExercise) throw notFound('Упражнение не найдено в программе');
  return dayExercise;
}

/** Checks that the client sent every item exactly once, then saves positions in the new order. */
async function saveOrder(
  ids: string[],
  existing: string[],
  update: (id: string, position: number) => Prisma.PrismaPromise<unknown>,
  prisma: PrismaClient,
) {
  const same = ids.length === existing.length && ids.every((id) => existing.includes(id));
  if (!same) {
    throw new AppError(
      409,
      'ORDER_OUTDATED',
      'Список изменился. Обновите страницу и попробуйте ещё раз',
    );
  }
  await prisma.$transaction(ids.map((id, position) => update(id, position)));
}

export async function createDay(prisma: PrismaClient, userId: string) {
  const days = await prisma.workoutDay.findMany({
    where: { userId },
    orderBy: { position: 'asc' },
  });
  if (days.length >= MAX_DAYS) {
    throw new AppError(409, 'DAY_LIMIT', `В программе может быть не больше ${MAX_DAYS} дней`);
  }

  const usedColors = new Set(days.map(({ color }) => color));
  const covers = dayCoverSchema.options;
  await prisma.workoutDay.create({
    data: {
      userId,
      position: (days.at(-1)?.position ?? -1) + 1,
      name: `День ${days.length + 1}`,
      color: dayColorSchema.options.find((color) => !usedColors.has(color)) ?? 'mint',
      cover: covers[days.length % covers.length] ?? 'bench',
    },
  });
}

export async function updateDay(
  prisma: PrismaClient,
  userId: string,
  dayId: string,
  data: UpdateDay,
) {
  await findDay(prisma, userId, dayId);
  await prisma.workoutDay.update({ where: { id: dayId }, data });
}

export async function deleteDay(prisma: PrismaClient, userId: string, dayId: string) {
  await findDay(prisma, userId, dayId);
  if ((await prisma.workoutDay.count({ where: { userId } })) === 1) {
    throw new AppError(409, 'LAST_DAY', 'В программе должен остаться хотя бы один день');
  }
  // Workouts done on this day stay in the history: they keep a snapshot of the day.
  await prisma.workoutDay.delete({ where: { id: dayId } });
}

export async function reorderDays(prisma: PrismaClient, userId: string, ids: string[]) {
  const days = await prisma.workoutDay.findMany({ where: { userId }, select: { id: true } });
  await saveOrder(
    ids,
    days.map(({ id }) => id),
    (id, position) => prisma.workoutDay.update({ where: { id }, data: { position } }),
    prisma,
  );
}

export async function addDayExercise(
  prisma: PrismaClient,
  userId: string,
  dayId: string,
  { exerciseId, hint, restSeconds }: AddDayExercise,
) {
  await findDay(prisma, userId, dayId);
  const exercise = await prisma.exercise.findFirst({
    where: { id: exerciseId, ...visibleTo(userId) },
  });
  if (!exercise) throw notFound('Упражнение не найдено');

  const last = await prisma.dayExercise.findFirst({
    where: { dayId },
    orderBy: { position: 'desc' },
  });
  await prisma.dayExercise.create({
    data: {
      dayId,
      exerciseId,
      position: (last?.position ?? -1) + 1,
      hint: hint ?? DEFAULT_HINT,
      restSeconds: restSeconds ?? DEFAULT_REST_SECONDS,
    },
  });
}

export async function updateDayExercise(
  prisma: PrismaClient,
  userId: string,
  id: string,
  data: UpdateDayExercise,
) {
  await findDayExercise(prisma, userId, id);
  await prisma.dayExercise.update({ where: { id }, data });
}

export async function removeDayExercise(prisma: PrismaClient, userId: string, id: string) {
  await findDayExercise(prisma, userId, id);
  await prisma.dayExercise.delete({ where: { id } });
}

export async function reorderDayExercises(
  prisma: PrismaClient,
  userId: string,
  dayId: string,
  ids: string[],
) {
  await findDay(prisma, userId, dayId);
  const items = await prisma.dayExercise.findMany({ where: { dayId }, select: { id: true } });
  await saveOrder(
    ids,
    items.map(({ id }) => id),
    (id, position) => prisma.dayExercise.update({ where: { id }, data: { position } }),
    prisma,
  );
}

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
