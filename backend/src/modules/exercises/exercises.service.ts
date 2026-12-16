import type { CreateExercise } from '@gym-log/shared';
import { notFound } from '../../lib/app-error';
import type { PrismaClient } from '../../lib/prisma';

export const exerciseFields = {
  id: true,
  slug: true,
  name: true,
  primaryMuscles: true,
  secondaryMuscles: true,
  equipment: true,
} as const;

/** Exercises the user can see: the built-in library and their own ones. */
export const visibleTo = (userId: string) => ({ OR: [{ ownerId: null }, { ownerId: userId }] });

export const listExercises = (prisma: PrismaClient, userId: string) =>
  prisma.exercise.findMany({
    where: visibleTo(userId),
    orderBy: { name: 'asc' },
    select: exerciseFields,
  });

export async function getExercise(prisma: PrismaClient, userId: string, id: string) {
  const exercise = await prisma.exercise.findFirst({
    where: { id, ...visibleTo(userId) },
    select: exerciseFields,
  });
  if (!exercise) throw notFound('Упражнение не найдено');
  return exercise;
}

export const createExercise = (prisma: PrismaClient, userId: string, data: CreateExercise) =>
  prisma.exercise.create({
    data: { ...data, ownerId: userId, equipment: 'other' },
    select: exerciseFields,
  });
