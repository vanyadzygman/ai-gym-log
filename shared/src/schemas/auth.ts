import { z } from 'zod';
import { themeSchema } from './common';

export const PASSWORD_MIN_LENGTH = 4;

/** Email and password, the same for registration and login. Messages are shown in the forms. */
export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Введите email, например name@mail.com')),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, {
      error: ({ input }) =>
        input
          ? `Нужно хотя бы ${PASSWORD_MIN_LENGTH} символа, сейчас ${(input as string).length}`
          : 'Введите пароль',
    })
    .max(128, 'Не больше 128 символов'),
});

export const userSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  theme: themeSchema,
  weeklyGoal: z.number().int(),
});
