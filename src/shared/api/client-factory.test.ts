import { AxiosError, AxiosHeaders } from "axios"
import { describe, expect, it, vi } from "vitest"

import { createApiClient } from "./client-factory"
import { AppApiError } from "./error"

import type { AxiosAdapter, AxiosResponse } from "axios"

interface RecordedRequest {
  url?: string
  method?: string
  headers: Record<string, string>
  signal?: AbortSignal
}

function makeAdapter(
  responder: (config: Parameters<AxiosAdapter>[0]) => Promise<AxiosResponse>,
  recorded: RecordedRequest[] = []
): { adapter: AxiosAdapter; recorded: RecordedRequest[] } {
  const adapter: AxiosAdapter = async config => {
    const rawHeaders = config.headers.toJSON()
    const headers: Record<string, string> = {}
    for (const [key, value] of Object.entries(rawHeaders)) {
      if (typeof value === "string") {
        headers[key] = value
      } else if (typeof value === "number" || typeof value === "boolean") {
        headers[key] = String(value)
      }
    }
    recorded.push({
      url: config.url,
      method: config.method,
      headers,
      signal: config.signal as AbortSignal | undefined
    })
    const response = await responder(config)
    if (response.status >= 400) {
      throw new AxiosError(
        `Request failed with status code ${response.status}`,
        response.status >= 500 ? "ERR_BAD_RESPONSE" : "ERR_BAD_REQUEST",
        config,
        null,
        response
      )
    }
    return response
  }
  return { adapter, recorded }
}

describe("createApiClient", () => {
  it("attaches Authorization header when token is provided", async () => {
    const recorded: RecordedRequest[] = []
    const { adapter } = makeAdapter(
      config =>
        Promise.resolve({
          data: { ok: true },
          status: 200,
          statusText: "OK",
          headers: new AxiosHeaders(),
          config
        }),
      recorded
    )

    const client = createApiClient({
      baseURL: "https://api.example.com",
      timeoutMs: 1000,
      getToken: () => "tok-123"
    })
    client.defaults.adapter = adapter

    const response = await client.get<{ ok: boolean }>("/users/me")
    expect(response.data).toEqual({ ok: true })
    expect(recorded[0]?.headers.Authorization).toBe("Bearer tok-123")
  })

  it("omits Authorization header when token is null", async () => {
    const recorded: RecordedRequest[] = []
    const { adapter } = makeAdapter(
      config =>
        Promise.resolve({
          data: {},
          status: 200,
          statusText: "OK",
          headers: new AxiosHeaders(),
          config
        }),
      recorded
    )

    const client = createApiClient({
      baseURL: "https://api.example.com",
      timeoutMs: 1000,
      getToken: () => null
    })
    client.defaults.adapter = adapter

    await client.get("/projects")
    expect(recorded[0]?.headers.Authorization).toBeUndefined()
    expect(recorded[0]?.headers.authorization).toBeUndefined()
  })

  it("generates X-Request-Id when not set", async () => {
    const recorded: RecordedRequest[] = []
    const { adapter } = makeAdapter(
      config =>
        Promise.resolve({
          data: {},
          status: 200,
          statusText: "OK",
          headers: new AxiosHeaders(),
          config
        }),
      recorded
    )
    const generateRequestId = vi.fn(() => "req-test-1")

    const client = createApiClient({
      baseURL: "https://api.example.com",
      timeoutMs: 1000,
      getToken: () => null,
      generateRequestId
    })
    client.defaults.adapter = adapter

    await client.get("/projects")
    expect(generateRequestId).toHaveBeenCalledTimes(1)
    expect(recorded[0]?.headers["X-Request-Id"]).toBe("req-test-1")
  })

  it("invokes onUnauthorized exactly once on 401 and rejects with AppApiError", async () => {
    const { adapter } = makeAdapter(config =>
      Promise.resolve({
        data: { error: { code: "TOKEN_EXPIRED", message: "expired" } },
        status: 401,
        statusText: "Unauthorized",
        headers: new AxiosHeaders(),
        config
      })
    )
    const onUnauthorized = vi.fn()

    const client = createApiClient({
      baseURL: "https://api.example.com",
      timeoutMs: 1000,
      getToken: () => "tok",
      onUnauthorized
    })
    client.defaults.adapter = adapter

    await expect(client.get("/users/me")).rejects.toBeInstanceOf(AppApiError)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
    expect(onUnauthorized.mock.calls[0]?.[0]).toBeInstanceOf(AppApiError)
  })

  it("does not call onUnauthorized for non-401 errors", async () => {
    const { adapter } = makeAdapter(config =>
      Promise.resolve({
        data: { error: { code: "INTERNAL", message: "boom" } },
        status: 500,
        statusText: "Server Error",
        headers: new AxiosHeaders(),
        config
      })
    )
    const onUnauthorized = vi.fn()

    const client = createApiClient({
      baseURL: "https://api.example.com",
      timeoutMs: 1000,
      getToken: () => "tok",
      onUnauthorized
    })
    client.defaults.adapter = adapter

    await expect(client.get("/x")).rejects.toBeInstanceOf(AppApiError)
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it("supports AbortSignal cancellation via the standard signal option", async () => {
    const controller = new AbortController()
    const adapter: AxiosAdapter = config =>
      new Promise((_resolve, reject) => {
        const signal = config.signal as AbortSignal | undefined
        signal?.addEventListener("abort", () => {
          // mimic axios's cancellation behavior
          reject(
            Object.assign(new Error("canceled"), {
              code: "ERR_CANCELED",
              isAxiosError: true
            })
          )
        })
      })

    const client = createApiClient({
      baseURL: "https://api.example.com",
      timeoutMs: 1000,
      getToken: () => null
    })
    client.defaults.adapter = adapter

    const promise = client.get("/slow", { signal: controller.signal })
    controller.abort()
    await expect(promise).rejects.toBeInstanceOf(AppApiError)
  })

  it("returns successful response body unchanged", async () => {
    const { adapter } = makeAdapter(config =>
      Promise.resolve({
        data: { items: [1, 2, 3] },
        status: 200,
        statusText: "OK",
        headers: new AxiosHeaders(),
        config
      })
    )

    const client = createApiClient({
      baseURL: "https://api.example.com",
      timeoutMs: 1000,
      getToken: () => null
    })
    client.defaults.adapter = adapter

    const response = await client.get<{ items: number[] }>("/items")
    expect(response.data).toEqual({ items: [1, 2, 3] })
  })
})
