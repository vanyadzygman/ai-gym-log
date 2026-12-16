import {
  currentWorkoutSchema,
  finishWorkoutSchema,
  nextWorkoutSchema,
  replaceWorkoutExerciseSchema,
  startWorkoutSchema,
  updateWorkoutExerciseSchema,
  updateWorkoutSchema,
  workoutSchema,
} from '@gym-log/shared';
import { z } from 'zod';
import type { App } from '../../app';
import {
  deleteWorkout,
  finishWorkout,
  getCurrentWorkout,
  getNextWorkout,
  replaceWorkoutExercise,
  startWorkout,
  updateNote,
  updateWorkoutExercise,
} from './workouts.service';

const params = z.object({ id: z.uuid() });

/** Every change answers with the whole workout, so the client always shows the saved state. */
export function workoutRoutes(app: App) {
  const response = { 200: workoutSchema };

  app.get(
    '/workouts/current',
    { schema: { response: { 200: currentWorkoutSchema } } },
    async (request) => ({ workout: await getCurrentWorkout(app.prisma, request.user.sub) }),
  );

  app.get('/workouts/next', { schema: { response: { 200: nextWorkoutSchema } } }, (request) =>
    getNextWorkout(app.prisma, request.user.sub),
  );

  app.post(
    '/workouts',
    { schema: { body: startWorkoutSchema, response: { 201: workoutSchema } } },
    async (request, reply) => {
      const workout = await startWorkout(app.prisma, request.user.sub, request.body);
      return reply.status(201).send(workout);
    },
  );

  app.patch(
    '/workouts/:id',
    { schema: { params, body: updateWorkoutSchema, response } },
    (request) => updateNote(app.prisma, request.user.sub, request.params.id, request.body.note),
  );

  app.post(
    '/workouts/:id/finish',
    { schema: { params, body: finishWorkoutSchema, response } },
    (request) => finishWorkout(app.prisma, request.user.sub, request.params.id, request.body.date),
  );

  app.delete('/workouts/:id', { schema: { params } }, async (request, reply) => {
    await deleteWorkout(app.prisma, request.user.sub, request.params.id);
    return reply.status(204).send();
  });

  app.patch(
    '/workouts/exercises/:id',
    { schema: { params, body: updateWorkoutExerciseSchema, response } },
    (request) =>
      updateWorkoutExercise(app.prisma, request.user.sub, request.params.id, request.body),
  );

  app.post(
    '/workouts/exercises/:id/replace',
    { schema: { params, body: replaceWorkoutExerciseSchema, response } },
    (request) =>
      replaceWorkoutExercise(
        app.prisma,
        request.user.sub,
        request.params.id,
        request.body.exerciseId,
      ),
  );
}
