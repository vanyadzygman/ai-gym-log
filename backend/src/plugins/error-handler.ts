import type { ErrorResponse } from '@gym-log/shared';
import type { FastifyError, FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../lib/app-error';

const body = (code: string, message: string): ErrorResponse => ({ error: { code, message } });

/** Turns every failure into the same JSON body with a message in the interface language. */
export function registerErrorHandler(app: FastifyInstance) {
  app.setNotFoundHandler((_request, reply) =>
    reply.status(404).send(body('NOT_FOUND', 'Такой страницы нет')),
  );

  app.setErrorHandler<FastifyError>((error, request, reply) => {
    // Fastify sets validationContext only when the request, not the response, is invalid.
    if (error instanceof ZodError && error.validationContext) {
      request.log.info({ err: error }, 'invalid request');
      return reply.status(400).send(body('VALIDATION_ERROR', 'Проверьте введённые данные'));
    }

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send(body(error.code, error.message));
    }

    if (error.statusCode === 429) {
      return reply
        .status(429)
        .send(body('TOO_MANY_REQUESTS', 'Слишком много попыток. Подождите минуту'));
    }

    if (error.statusCode && error.statusCode < 500) {
      request.log.info({ err: error }, 'request rejected');
      return reply.status(error.statusCode).send(body(error.code, 'Не удалось обработать запрос'));
    }

    request.log.error({ err: error }, 'unexpected error');
    return reply
      .status(500)
      .send(body('INTERNAL_ERROR', 'Что-то сломалось на сервере. Попробуйте ещё раз'));
  });
}
