import { createExerciseSchema, exerciseListSchema, exerciseSchema } from '@gym-log/shared';
import { z } from 'zod';
import type { App } from '../../app';
import { createExercise, getExercise, listExercises } from './exercises.service';

export function exerciseRoutes(app: App) {
  app.get('/exercises', { schema: { response: { 200: exerciseListSchema } } }, (request) =>
    listExercises(app.prisma, request.user.sub),
  );

  app.get(
    '/exercises/:id',
    { schema: { params: z.object({ id: z.uuid() }), response: { 200: exerciseSchema } } },
    (request) => getExercise(app.prisma, request.user.sub, request.params.id),
  );

  app.post(
    '/exercises',
    { schema: { body: createExerciseSchema, response: { 201: exerciseSchema } } },
    async (request, reply) => {
      const exercise = await createExercise(app.prisma, request.user.sub, request.body);
      return reply.status(201).send(exercise);
    },
  );
}
