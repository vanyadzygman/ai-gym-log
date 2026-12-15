import type { z } from 'zod';
import type { errorResponseSchema } from '../schemas/error';
import type { healthResponseSchema } from '../schemas/health';

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
export type HealthResponse = z.infer<typeof healthResponseSchema>;
