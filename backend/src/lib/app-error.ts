/** An expected failure. The message is shown to the user, so write it in the interface language. */
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const notFound = (message: string) => new AppError(404, 'NOT_FOUND', message);
