import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig
} from "axios"

import { normalizeApiError } from "./error"

import type { AppApiError } from "./error"

export interface CreateApiClientOptions {
  baseURL: string
  timeoutMs: number
  getToken: () => string | null
  onUnauthorized?: (error: AppApiError) => void
  generateRequestId?: () => string
}

const REQUEST_ID_HEADER = "X-Request-Id"

function defaultRequestId(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID()
  }
  // Lightweight RFC4122-ish fallback for older runtimes.
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function isFormData(value: unknown): value is FormData {
  return typeof FormData !== "undefined" && value instanceof FormData
}

/**
 * Build a configured axios instance.
 *
 * Behavior:
 * - Attaches `Authorization: Bearer <token>` when a token is available.
 * - Stamps `X-Request-Id` for tracing when the caller did not set one.
 * - Sets a JSON `Content-Type` for non-FormData payloads.
 * - Normalizes thrown errors to {@link AppApiError}; on 401 invokes
 *   `onUnauthorized` exactly once.
 * - Supports `AbortSignal` via the standard axios `signal` option.
 */
export function createApiClient(
  options: CreateApiClientOptions
): AxiosInstance {
  const {
    baseURL,
    timeoutMs,
    getToken,
    onUnauthorized,
    generateRequestId = defaultRequestId
  } = options

  const instance = axios.create({
    baseURL,
    timeout: timeoutMs,
    withCredentials: false
  })

  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const headers = config.headers
    const token = getToken()
    if (token) {
      headers.set("Authorization", `Bearer ${token}`)
    } else if (headers.has("Authorization")) {
      headers.delete("Authorization")
    }

    if (!headers.has(REQUEST_ID_HEADER)) {
      headers.set(REQUEST_ID_HEADER, generateRequestId())
    }

    if (
      config.data !== undefined &&
      config.data !== null &&
      !isFormData(config.data) &&
      !headers.has("Content-Type")
    ) {
      headers.set("Content-Type", "application/json")
    }

    return config
  })

  instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: unknown) => {
      const apiError = normalizeApiError(error)
      if (apiError.status === 401 && onUnauthorized) {
        try {
          onUnauthorized(apiError)
        } catch (handlerError) {
          console.error(
            "[api-client] onUnauthorized handler threw:",
            handlerError
          )
        }
      }
      return Promise.reject(apiError)
    }
  )

  return instance
}
