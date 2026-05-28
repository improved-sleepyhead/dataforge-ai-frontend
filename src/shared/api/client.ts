import { env } from "@/shared/config/env"

import { authTokenProvider } from "./auth-token"
import { createApiClient } from "./client-factory"
import { emitUnauthorized } from "./unauthorized-bus"

import type { AxiosInstance } from "axios"

let cached: AxiosInstance | null = null

/**
 * Returns the shared axios instance, building it on first call. `axios.create`
 * does not perform any network I/O so importing this module on the server is
 * safe; the instance is only used when callers actually issue a request.
 */
export function getApiClient(): AxiosInstance {
  cached ??= createApiClient({
    baseURL: env.NEXT_PUBLIC_API_BASE_URL,
    timeoutMs: env.NEXT_PUBLIC_REQUEST_TIMEOUT_MS,
    getToken: () => authTokenProvider.getToken(),
    onUnauthorized: error => {
      emitUnauthorized(error)
    }
  })
  return cached
}

/**
 * Convenience export for ergonomic call sites: `apiClient.get(...)`. Internally
 * delegates to {@link getApiClient} so the instance stays lazy at import time.
 */
export const apiClient = {
  get request(): AxiosInstance["request"] {
    return getApiClient().request.bind(getApiClient())
  },
  get get(): AxiosInstance["get"] {
    return getApiClient().get.bind(getApiClient())
  },
  get delete(): AxiosInstance["delete"] {
    return getApiClient().delete.bind(getApiClient())
  },
  get head(): AxiosInstance["head"] {
    return getApiClient().head.bind(getApiClient())
  },
  get options(): AxiosInstance["options"] {
    return getApiClient().options.bind(getApiClient())
  },
  get post(): AxiosInstance["post"] {
    return getApiClient().post.bind(getApiClient())
  },
  get put(): AxiosInstance["put"] {
    return getApiClient().put.bind(getApiClient())
  },
  get patch(): AxiosInstance["patch"] {
    return getApiClient().patch.bind(getApiClient())
  }
} as const

/**
 * Reset the cached singleton. Intended for tests only.
 */
export function __resetApiClientForTests(): void {
  cached = null
}
