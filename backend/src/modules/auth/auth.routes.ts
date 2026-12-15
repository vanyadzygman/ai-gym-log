import { credentialsSchema, userSchema } from '@gym-log/shared';
import { z } from 'zod';
import type { App } from '../../app';
import type { Env } from '../../config/env';
import { endSession, requireUser, startSession, unauthorized } from '../../plugins/auth';
import { findUser, registerUser, verifyCredentials } from './auth.service';

export function authRoutes(app: App, env: Env) {
  const limited = {
    rateLimit: { max: env.AUTH_ATTEMPTS_PER_MINUTE, timeWindow: '1 minute', groupId: 'auth' },
  };

  app.post(
    '/auth/register',
    { config: limited, schema: { body: credentialsSchema, response: { 201: userSchema } } },
    async (request, reply) => {
      const user = await registerUser(app.prisma, request.body);
      await startSession(reply, user.id, env);
      return reply.status(201).send(user);
    },
  );

  app.post(
    '/auth/login',
    { config: limited, schema: { body: credentialsSchema, response: { 200: userSchema } } },
    async (request, reply) => {
      const user = await verifyCredentials(app.prisma, request.body);
      await startSession(reply, user.id, env);
      return user;
    },
  );

  app.post('/auth/logout', { schema: { response: { 204: z.undefined() } } }, (_request, reply) => {
    endSession(reply);
    return reply.status(204).send();
  });

  app.get(
    '/auth/me',
    { preHandler: requireUser, schema: { response: { 200: userSchema } } },
    async (request, reply) => {
      const user = await findUser(app.prisma, request.user.sub);
      if (!user) throw unauthorized();

      // Opening the app extends the session, so an active user is never asked to sign in again.
      await startSession(reply, user.id, env);
      return user;
    },
  );
}
