import type { UpdateWorkoutExercise, Workout } from '@gym-log/shared';
import { Prisma } from '../../../generated/prisma/client';
import { AppError, notFound } from '../../lib/app-error';
import type { PrismaClient } from '../../lib/prisma';
import { exerciseFields, getExercise } from '../exercises/exercises.service';

const workoutFields = {
  id: true,
  dayId: true,
  dayName: true,
  dayColor: true,
  dayCover: true,
  date: true,
  startedAt: true,
  finishedAt: true,
  note: true,
  exercises: {
    orderBy: { position: 'asc' },
    select: {
      id: true,
      name: true,
      hint: true,
      restSeconds: true,
      status: true,
      weightKg: true,
      replacedName: true,
      exercise: { select: exerciseFields },
    },
  },
} as const;

type Session = Prisma.WorkoutSessionGetPayload<{ select: typeof workoutFields }>;

/** `@db.Date` comes back as midnight UTC of that day. */
const toLocalDate = (date: Date) => date.toISOString().slice(0, 10);
const finished = { finishedAt: { not: null } } as const;

/** The weight from the latest finished workout for each exercise of this one. */
async function lastWeights(prisma: PrismaClient, userId: string, session: Session) {
  const rows = await prisma.sessionExercise.findMany({
    where: {
      exerciseId: { in: session.exercises.map(({ exercise }) => exercise.id) },
      weightKg: { not: null },
      session: { userId, ...finished, id: { not: session.id } },
    },
    orderBy: { session: { finishedAt: 'desc' } },
    distinct: ['exerciseId'],
    select: { exerciseId: true, weightKg: true },
  });
  return new Map(rows.map(({ exerciseId, weightKg }) => [exerciseId, weightKg?.toNumber()]));
}

async function toWorkout(prisma: PrismaClient, userId: string, session: Session): Promise<Workout> {
  const last = await lastWeights(prisma, userId, session);
  return {
    ...session,
    date: toLocalDate(session.date),
    startedAt: session.startedAt.toISOString(),
    finishedAt: session.finishedAt?.toISOString() ?? null,
    exercises: session.exercises.map((item) => ({
      ...item,
      weightKg: item.weightKg?.toNumber() ?? null,
      lastWeightKg: last.get(item.exercise.id) ?? null,
    })),
  };
}

export async function getWorkout(prisma: PrismaClient, userId: string, id: string) {
  const session = await prisma.workoutSession.findFirst({
    where: { id, userId },
    select: workoutFields,
  });
  if (!session) throw notFound('Тренировка не найдена');
  return toWorkout(prisma, userId, session);
}

async function findWorkout(prisma: PrismaClient, userId: string, id: string) {
  const session = await prisma.workoutSession.findFirst({
    where: { id, userId },
    select: { finishedAt: true },
  });
  if (!session) throw notFound('Тренировка не найдена');
  return session;
}

async function findWorkoutExercise(prisma: PrismaClient, userId: string, id: string) {
  const item = await prisma.sessionExercise.findFirst({ where: { id, session: { userId } } });
  if (!item) throw notFound('Упражнение не найдено в тренировке');
  return item;
}

/** Finished workouts of a month for the calendar, in the order they were done. */
export async function listMonth(prisma: PrismaClient, userId: string, month: string) {
  const from = new Date(`${month}-01`);
  const to = new Date(from);
  to.setUTCMonth(to.getUTCMonth() + 1);

  const sessions = await prisma.workoutSession.findMany({
    where: { userId, ...finished, date: { gte: from, lt: to } },
    orderBy: [{ date: 'asc' }, { finishedAt: 'asc' }],
    select: {
      id: true,
      dayName: true,
      dayColor: true,
      dayCover: true,
      date: true,
      exercises: { select: { status: true } },
    },
  });
  return sessions.map(({ exercises, date, ...session }) => ({
    ...session,
    date: toLocalDate(date),
    done: exercises.filter(({ status }) => status === 'done').length,
    total: exercises.length,
  }));
}

export async function getCurrentWorkout(prisma: PrismaClient, userId: string) {
  const session = await prisma.workoutSession.findFirst({
    where: { userId, finishedAt: null },
    select: workoutFields,
  });
  return session && toWorkout(prisma, userId, session);
}

/** The next day goes round the program after the day of the last finished workout. */
export async function getNextWorkout(prisma: PrismaClient, userId: string) {
  const [days, last, dates] = await Promise.all([
    prisma.workoutDay.findMany({
      where: { userId },
      orderBy: { position: 'asc' },
      select: { id: true },
    }),
    prisma.workoutSession.findFirst({
      where: { userId, ...finished, dayId: { not: null } },
      orderBy: { finishedAt: 'desc' },
      select: { dayId: true },
    }),
    prisma.workoutSession.groupBy({
      by: ['dayId'],
      where: { userId, ...finished, dayId: { not: null } },
      _max: { date: true },
    }),
  ]);

  const lastIndex = days.findIndex(({ id }) => id === last?.dayId);
  const next = days[(lastIndex + 1) % days.length];
  const lastDates: Record<string, string> = {};
  for (const { dayId, _max } of dates) {
    if (dayId && _max.date) lastDates[dayId] = toLocalDate(_max.date);
  }
  return { dayId: next?.id ?? null, lastDates };
}

/** Copies the exercises of the day, so later changes of the program do not touch this workout. */
export async function startWorkout(
  prisma: PrismaClient,
  userId: string,
  { dayId, date }: { dayId: string; date: string },
) {
  const day = await prisma.workoutDay.findFirst({
    where: { id: dayId, userId },
    include: {
      exercises: {
        orderBy: { position: 'asc' },
        include: { exercise: { select: { name: true } } },
      },
    },
  });
  if (!day) throw notFound('День не найден');
  if (day.exercises.length === 0) {
    throw new AppError(409, 'DAY_EMPTY', 'В этом дне пока нет упражнений');
  }

  try {
    const session = await prisma.workoutSession.create({
      data: {
        userId,
        dayId,
        dayName: day.name,
        dayColor: day.color,
        dayCover: day.cover,
        date: new Date(date),
        exercises: {
          create: day.exercises.map(({ exerciseId, exercise, hint, restSeconds }, position) => ({
            exerciseId,
            position,
            name: exercise.name,
            hint,
            restSeconds,
          })),
        },
      },
      select: workoutFields,
    });
    return await toWorkout(prisma, userId, session);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError(
        409,
        'WORKOUT_IN_PROGRESS',
        'Уже есть начатая тренировка. Завершите или отмените её',
      );
    }
    throw error;
  }
}

export async function updateNote(prisma: PrismaClient, userId: string, id: string, note: string) {
  await findWorkout(prisma, userId, id);
  await prisma.workoutSession.update({ where: { id }, data: { note: note || null } });
  return getWorkout(prisma, userId, id);
}

/** Saves the date the user sees on their phone: a workout after midnight belongs to the new day. */
export async function finishWorkout(
  prisma: PrismaClient,
  userId: string,
  id: string,
  date: string,
) {
  const { finishedAt } = await findWorkout(prisma, userId, id);
  if (!finishedAt) {
    await prisma.workoutSession.update({
      where: { id },
      data: { finishedAt: new Date(), date: new Date(date) },
    });
  }
  return getWorkout(prisma, userId, id);
}

export async function deleteWorkout(prisma: PrismaClient, userId: string, id: string) {
  const { count } = await prisma.workoutSession.deleteMany({ where: { id, userId } });
  if (count === 0) throw notFound('Тренировка не найдена');
}

export async function updateWorkoutExercise(
  prisma: PrismaClient,
  userId: string,
  id: string,
  { status, weightKg }: UpdateWorkoutExercise,
) {
  const item = await findWorkoutExercise(prisma, userId, id);
  await prisma.sessionExercise.update({
    where: { id },
    data: {
      status,
      weightKg: weightKg && Math.round(weightKg * 100) / 100,
    },
  });
  return getWorkout(prisma, userId, item.sessionId);
}

/** Swaps the exercise in this workout only. The weight belongs to the old exercise, so it is cleared. */
export async function replaceWorkoutExercise(
  prisma: PrismaClient,
  userId: string,
  id: string,
  exerciseId: string,
) {
  const item = await findWorkoutExercise(prisma, userId, id);
  const exercise = await getExercise(prisma, userId, exerciseId);

  if (exercise.id !== item.exerciseId) {
    const planned = item.replacedName ?? item.name;
    await prisma.sessionExercise.update({
      where: { id },
      data: {
        exerciseId: exercise.id,
        name: exercise.name,
        replacedName: exercise.name === planned ? null : planned,
        weightKg: null,
      },
    });
  }
  return getWorkout(prisma, userId, item.sessionId);
}
