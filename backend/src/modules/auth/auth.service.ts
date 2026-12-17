import type { Credentials } from '@gym-log/shared';
import { hash, verify } from 'argon2';
import { Prisma } from '../../../generated/prisma/client';
import { AppError } from '../../lib/app-error';
import type { PrismaClient } from '../../lib/prisma';
import { createStarterProgram } from '../program/program.service';

export const publicFields = { id: true, email: true, theme: true, weeklyGoal: true } as const;

export async function registerUser(prisma: PrismaClient, { email, password }: Credentials) {
  const passwordHash = await hash(password);

  try {
    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email, passwordHash }, select: publicFields });
      await createStarterProgram(tx, user.id);
      return user;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError(409, 'EMAIL_TAKEN', 'Этот email уже зарегистрирован. Попробуйте войти');
    }
    throw error;
  }
}

export async function verifyCredentials(prisma: PrismaClient, { email, password }: Credentials) {
  const found = await prisma.user.findUnique({
    where: { email },
    select: { ...publicFields, passwordHash: true },
  });

  // The answer does not tell which part was wrong.
  if (!found || !(await verify(found.passwordHash, password))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Неверный email или пароль');
  }

  const { id, theme, weeklyGoal } = found;
  return { id, email, theme, weeklyGoal };
}

export const findUser = (prisma: PrismaClient, id: string) =>
  prisma.user.findUnique({ where: { id }, select: publicFields });
