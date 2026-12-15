import { errorResponseSchema } from '@gym-log/shared';
import type { ZodType } from 'zod';

/** A failed request. The message is ready to show to the user. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const offline = () =>
  new ApiError(0, 'NETWORK_ERROR', 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз');

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      ...(body !== undefined && {
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw offline();
  }

  if (response.ok) return response;

  const parsed = errorResponseSchema.safeParse(await response.json().catch(() => null));
  // A proxy or the hosting answers without our error body when the backend is down.
  if (!parsed.success) throw offline();
  throw new ApiError(response.status, parsed.data.error.code, parsed.data.error.message);
}

/** Sends a request and checks the answer against a schema from @gym-log/shared. */
export async function request<T>(
  schema: ZodType<T>,
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await send(method, path, body);
  return schema.parse(await response.json());
}

/** For requests that answer 204 without a body. */
export async function command(method: string, path: string, body?: unknown): Promise<void> {
  await send(method, path, body);
}
