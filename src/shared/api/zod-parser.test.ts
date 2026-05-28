import { describe, expect, it } from "vitest"
import { z } from "zod"

import { AppApiError } from "./error"
import { parseResponse } from "./zod-parser"

const userSchema = z.object({
  id: z.string(),
  email: z.string().email()
})

describe("parseResponse", () => {
  it("returns parsed data on success", () => {
    const result = parseResponse(userSchema, {
      id: "u1",
      email: "user@example.com"
    })
    expect(result).toEqual({ id: "u1", email: "user@example.com" })
  })

  it("throws AppApiError(RESPONSE_VALIDATION_FAILED) on failure", () => {
    expect(() =>
      parseResponse(userSchema, { id: "u1", email: "nope" })
    ).toThrow(AppApiError)
    try {
      parseResponse(userSchema, { id: "u1", email: "nope" }, "GET /users/me")
    } catch (error) {
      expect(error).toBeInstanceOf(AppApiError)
      const err = error as AppApiError
      expect(err.code).toBe("RESPONSE_VALIDATION_FAILED")
      expect(err.message).toContain("GET /users/me")
      const fieldErrors = (err.details?.fieldErrors ?? {}) as Record<
        string,
        string[]
      >
      expect(fieldErrors.email?.length ?? 0).toBeGreaterThan(0)
    }
  })
})
