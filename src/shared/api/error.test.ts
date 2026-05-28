import axios, { AxiosError, AxiosHeaders } from "axios"
import { describe, expect, it } from "vitest"

import { AppApiError, normalizeApiError } from "./error"

function makeAxiosError({
  status,
  data,
  code,
  message = "Request failed"
}: {
  status?: number
  data?: unknown
  code?: string
  message?: string
}): AxiosError {
  const err = new AxiosError(
    message,
    code,
    {
      headers: new AxiosHeaders()
    },
    {},
    status === undefined
      ? undefined
      : {
          status,
          statusText: "",
          data,
          headers: new AxiosHeaders(),
          config: { headers: new AxiosHeaders() }
        }
  )
  return err
}

describe("normalizeApiError", () => {
  it("maps backend error body shape", () => {
    const err = makeAxiosError({
      status: 422,
      data: {
        error: {
          code: "DATASET_VERSION_NOT_ANALYZABLE",
          message: "Cannot analyze.",
          retryable: false,
          requestId: "req_abc",
          fieldErrors: { name: ["required"] }
        }
      }
    })
    const normalized = normalizeApiError(err)
    expect(normalized).toBeInstanceOf(AppApiError)
    expect(normalized.status).toBe(422)
    expect(normalized.code).toBe("DATASET_VERSION_NOT_ANALYZABLE")
    expect(normalized.message).toBe("Cannot analyze.")
    expect(normalized.requestId).toBe("req_abc")
    expect(normalized.retryable).toBe(false)
    expect(normalized.fieldErrors).toEqual({ name: ["required"] })
  })

  it("maps axios response without error body to HTTP_<status>", () => {
    const err = makeAxiosError({ status: 500 })
    const normalized = normalizeApiError(err)
    expect(normalized.status).toBe(500)
    expect(normalized.code).toBe("HTTP_500")
    expect(normalized.retryable).toBe(true)
  })

  it("flags 401 with requiresLogout", () => {
    const err = makeAxiosError({ status: 401, data: undefined })
    const normalized = normalizeApiError(err)
    expect(normalized.status).toBe(401)
    expect(normalized.code).toBe("UNAUTHENTICATED")
    expect(normalized.requiresLogout).toBe(true)
  })

  it("preserves backend code on 401 when present", () => {
    const err = makeAxiosError({
      status: 401,
      data: { error: { code: "TOKEN_EXPIRED", message: "Token expired." } }
    })
    const normalized = normalizeApiError(err)
    expect(normalized.code).toBe("TOKEN_EXPIRED")
    expect(normalized.requiresLogout).toBe(true)
  })

  it("maps network errors with no response", () => {
    const err = makeAxiosError({ status: undefined })
    const normalized = normalizeApiError(err)
    expect(normalized.code).toBe("NETWORK_ERROR")
    expect(normalized.status).toBe(0)
    expect(normalized.retryable).toBe(true)
  })

  it("maps timeout (ECONNABORTED) errors", () => {
    const err = makeAxiosError({
      status: undefined,
      code: "ECONNABORTED",
      message: "timeout of 1000ms exceeded"
    })
    const normalized = normalizeApiError(err)
    expect(normalized.code).toBe("REQUEST_TIMEOUT")
    expect(normalized.retryable).toBe(true)
  })

  it("maps cancellation errors", () => {
    const cancel = new axios.Cancel("user aborted") as unknown as AxiosError
    const normalized = normalizeApiError(cancel)
    expect(normalized.code).toBe("REQUEST_CANCELLED")
    expect(normalized.retryable).toBe(false)
  })

  it("maps non-axios Error to UNKNOWN_ERROR", () => {
    const normalized = normalizeApiError(new Error("boom"))
    expect(normalized.code).toBe("UNKNOWN_ERROR")
    expect(normalized.message).toBe("boom")
  })

  it("maps arbitrary thrown values to UNKNOWN_ERROR while preserving raw", () => {
    const normalized = normalizeApiError({ weird: true })
    expect(normalized.code).toBe("UNKNOWN_ERROR")
    expect(normalized.raw).toEqual({ weird: true })
  })

  it("does not log Authorization header in details", () => {
    const err = makeAxiosError({ status: 500 })
    const normalized = normalizeApiError(err)
    const serialized = JSON.stringify({
      status: normalized.status,
      code: normalized.code,
      details: normalized.details
    })
    expect(serialized.toLowerCase()).not.toContain("authorization")
    expect(serialized.toLowerCase()).not.toContain("bearer")
  })

  it("returns the same instance when given an AppApiError", () => {
    const original = new AppApiError({
      status: 0,
      code: "UNKNOWN_ERROR",
      message: "noop"
    })
    expect(normalizeApiError(original)).toBe(original)
  })
})
