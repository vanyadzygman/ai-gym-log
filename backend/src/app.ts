import rateLimit from '@fastify/rate-limit';
import Fastify from 'fastify';
import type { Env } from './config/env';
import { createPrisma, type PrismaClient } from './lib/prisma';
import { databaseStore } from './lib/rate-limit-store';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from './lib/zod-type-provider';
import { authRoutes } from './modules/auth/auth.routes';
import { exerciseRoutes } from './modules/exercises/exercises.routes';
import { healthRoutes } from './modules/health/health.routes';
import { programRoutes } from './modules/program/program.routes';
import { settingsRoutes } from './modules/settings/settings.routes';
import { statsRoutes } from './modules/stats/stats.routes';
import { workoutRoutes } from './modules/workouts/workouts.routes';
import { registerAuth, requireUser } from './plugins/auth';
import { registerErrorHandler } from './plugins/error-handler';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

/** Builds the application without starting a server, so tests can call it through inject(). */
export function buildApp(env: Env) {
  const app = Fastify({
    // Vercel writes the address of the visitor into X-Forwarded-For and drops the one the visitor
    // sent. Without such a proxy the header could be forged, so it is ignored.
    trustProxy: env.VERCEL,
    logger: {
      level: env.LOG_LEVEL,
      ...(env.NODE_ENV === 'development' && { transport: { target: 'pino-pretty' } }),
    },
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  registerErrorHandler(app);

  const prisma = createPrisma(env.DATABASE_URL);
  app.decorate('prisma', prisma);
  app.addHook('onClose', () => prisma.$disconnect());

  // Answers depend on the user, so neither the browser nor the hosting may keep a copy.
  app.addHook('onSend', async (_request, reply, payload) => {
    if (!reply.hasHeader('cache-control')) reply.header('cache-control', 'no-store');
    return payload;
  });

  registerAuth(app, env);
  app.register(rateLimit, { global: false, store: databaseStore(prisma) });

  app.register(
    (api, _options, done) => {
      healthRoutes(api);
      authRoutes(api, env);

      // Everything below needs a signed-in user.
      api.register((user, _userOptions, userDone) => {
        user.addHook('preHandler', requireUser);
        exerciseRoutes(user);
        programRoutes(user);
        workoutRoutes(user);
        statsRoutes(user);
        settingsRoutes(user);
        userDone();
      });
      done();
    },
    { prefix: '/api' },
  );

  return app;
}

export type App = ReturnType<typeof buildApp>;
