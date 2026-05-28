import axios, { type AxiosError } from "axios"

export type AppApiErrorCode =
  | "NETWORK_ERROR"
  | "REQUEST_TIMEOUT"
  | "REQUEST_CANCELLED"
  | "UNAUTHENTICATED"
  | "RESPONSE_VALIDATION_FAILED"
  | "UNKNOWN_ERROR"
  | (string & {})

export interface AppApiErrorOptions {
  status: number
  code: AppApiErrorCode
  message: string
  details?: Record<string, unknown>
  requestId?: string
  retryable?: boolean
  fieldErrors?: Record<string, string[]>
  raw?: unknown
}

interface BackendErrorBody {
  error?: {
    code?: string
    message?: string
    details?: Record<string, unknown>
    requestId?: string
    retryable?: boolean
    fieldErrors?: Record<string, string[]>
  }
}

export class AppApiError extends Error {
  readonly status: number
  readonly code: AppApiErrorCode
  readonly details?: Record<string, unknown>
  readonly requestId?: string
  readonly retryable?: boolean
  readonly fieldErrors?: Record<string, string[]>
  readonly raw?: unknown

  constructor(options: AppApiErrorOptions) {
    super(options.message)
    this.name = "AppApiError"
    this.status = options.status
    this.code = options.code
    this.details = options.details
    this.requestId = options.requestId
    this.retryable = options.retryable
    this.fieldErrors = options.fieldErrors
    this.raw = options.raw
  }

  /**
   * True when the error originates from an authentication failure that
   * should trigger a controlled logout.
   */
  get requiresLogout(): boolean {
    return this.status === 401
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function readBackendError(
  data: unknown
): BackendErrorBody["error"] | undefined {
  if (!isPlainObject(data)) return undefined
  const error = (data as BackendErrorBody).error
  return isPlainObject(error) ? error : undefined
}

function isAxiosError(value: unknown): value is AxiosError {
  // axios.isAxiosError is the canonical check; fall back to duck-typing for
  // unit-test friendliness when axios isn't fully initialised.
  if (typeof axios.isAxiosError === "function" && axios.isAxiosError(value)) {
    return true
  }
  return (
    isPlainObject(value) &&
    (value as { isAxiosError?: unknown }).isAxiosError === true
  )
}

/**
 * Normalize any thrown value coming out of the axios client into an
 * {@link AppApiError}. The implementation deliberately avoids capturing
 * Authorization headers or full URLs with query strings to keep signed
 * download URLs and tokens out of error objects/logs.
 */
export function normalizeApiError(input: unknown): AppApiError {
  if (input instanceof AppApiError) return input

  if (isAxiosError(input)) {
    if (axios.isCancel(input)) {
      return new AppApiError({
        status: 0,
        code: "REQUEST_CANCELLED",
        message: "Request was cancelled.",
        retryable: false,
        raw: input.message
      })
    }

    const code = input.code
    if (code === "ECONNABORTED" || code === "ETIMEDOUT") {
      return new AppApiError({
        status: 0,
        code: "REQUEST_TIMEOUT",
        message: "Request timed out. Please retry.",
        retryable: true,
        raw: input.message
      })
    }

    const response = input.response
    if (!response) {
      return new AppApiError({
        status: 0,
        code: "NETWORK_ERROR",
        message: "Network error. Please retry.",
        retryable: true,
        raw: input.message
      })
    }

    const status = response.status
    const backendError = readBackendError(response.data)

    if (backendError) {
      return new AppApiError({
        status,
        code:
          backendError.code ??
          (status === 401 ? "UNAUTHENTICATED" : `HTTP_${status}`),
        message:
          backendError.message ??
          fallbackMessageForStatus(status, "Request failed."),
        details: backendError.details,
        requestId: backendError.requestId,
        retryable: backendError.retryable,
        fieldErrors: backendError.fieldErrors
      })
    }

    return new AppApiError({
      status,
      code: status === 401 ? "UNAUTHENTICATED" : `HTTP_${status}`,
      message: fallbackMessageForStatus(status, "Request failed."),
      retryable: status >= 500
    })
  }

  if (input instanceof Error) {
    return new AppApiError({
      status: 0,
      code: "UNKNOWN_ERROR",
      message: input.message || "Unexpected error.",
      raw: input.message
    })
  }

  return new AppApiError({
    status: 0,
    code: "UNKNOWN_ERROR",
    message: "Unexpected error.",
    raw: input
  })
}

function fallbackMessageForStatus(status: number, fallback: string): string {
  if (status === 401) return "You need to sign in to continue."
  if (status === 403) return "You do not have access to this resource."
  if (status === 404) return "The requested resource was not found."
  if (status === 409) return "Conflict with the current resource state."
  if (status === 422) return "The request could not be processed."
  if (status >= 500) return "The service is unavailable. Please retry."
  return fallback
}
