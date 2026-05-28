import { AppApiError } from "./error"

import type { z } from "zod"

/**
 * Validate a backend payload against a zod schema. On failure, throws an
 * {@link AppApiError} with code `RESPONSE_VALIDATION_FAILED` and flattened
 * field errors so the caller can route it through the same UI error pipeline
 * as transport errors.
 */
export function parseResponse<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  data: unknown,
  context?: string
): z.infer<TSchema> {
  const result = schema.safeParse(data)
  if (result.success) {
    return result.data
  }

  const flattened = result.error.flatten()
  throw new AppApiError({
    status: 0,
    code: "RESPONSE_VALIDATION_FAILED",
    message: context
      ? `Response validation failed for ${context}.`
      : "Response validation failed.",
    details: {
      formErrors: flattened.formErrors,
      fieldErrors: flattened.fieldErrors
    }
  })
}
