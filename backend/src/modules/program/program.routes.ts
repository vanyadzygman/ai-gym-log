import {
  addDayExerciseSchema,
  orderSchema,
  programSchema,
  updateDayExerciseSchema,
  updateDaySchema,
} from '@gym-log/shared';
import { z } from 'zod';
import type { App } from '../../app';
import {
  addDayExercise,
  createDay,
  deleteDay,
  getProgram,
  removeDayExercise,
  reorderDayExercises,
  reorderDays,
  updateDay,
  updateDayExercise,
} from './program.service';

const dayParams = z.object({ dayId: z.uuid() });
const itemParams = z.object({ id: z.uuid() });

/** Every change answers with the whole program, so the client always shows the saved state. */
export function programRoutes(app: App) {
  const response = { 200: programSchema };
  const program = (userId: string) => getProgram(app.prisma, userId);

  app.get('/program', { schema: { response } }, (request) => program(request.user.sub));

  app.post('/program/days', { schema: { response } }, async (request) => {
    await createDay(app.prisma, request.user.sub);
    return program(request.user.sub);
  });

  app.patch(
    '/program/days/:dayId',
    { schema: { params: dayParams, body: updateDaySchema, response } },
    async (request) => {
      await updateDay(app.prisma, request.user.sub, request.params.dayId, request.body);
      return program(request.user.sub);
    },
  );

  app.delete(
    '/program/days/:dayId',
    { schema: { params: dayParams, response } },
    async (request) => {
      await deleteDay(app.prisma, request.user.sub, request.params.dayId);
      return program(request.user.sub);
    },
  );

  app.put('/program/order', { schema: { body: orderSchema, response } }, async (request) => {
    await reorderDays(app.prisma, request.user.sub, request.body.ids);
    return program(request.user.sub);
  });

  app.post(
    '/program/days/:dayId/exercises',
    { schema: { params: dayParams, body: addDayExerciseSchema, response } },
    async (request) => {
      await addDayExercise(app.prisma, request.user.sub, request.params.dayId, request.body);
      return program(request.user.sub);
    },
  );

  app.put(
    '/program/days/:dayId/order',
    { schema: { params: dayParams, body: orderSchema, response } },
    async (request) => {
      await reorderDayExercises(
        app.prisma,
        request.user.sub,
        request.params.dayId,
        request.body.ids,
      );
      return program(request.user.sub);
    },
  );

  app.patch(
    '/program/exercises/:id',
    { schema: { params: itemParams, body: updateDayExerciseSchema, response } },
    async (request) => {
      await updateDayExercise(app.prisma, request.user.sub, request.params.id, request.body);
      return program(request.user.sub);
    },
  );

  app.delete(
    '/program/exercises/:id',
    { schema: { params: itemParams, response } },
    async (request) => {
      await removeDayExercise(app.prisma, request.user.sub, request.params.id);
      return program(request.user.sub);
    },
  );
}
