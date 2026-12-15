import { z } from 'zod';

/** Every failed API request answers with this body. The message is ready to show to the user. */
export const errorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});
