import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const ORIGINAL_VARS = [
  "NEXT_PUBLIC_API_BASE_URL",
  "NEXT_PUBLIC_API_MODE",
  "NEXT_PUBLIC_APP_NAME",
  "NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER",
  "NEXT_PUBLIC_REQUEST_TIMEOUT_MS"
] as const

async function loadEnv() {
  vi.resetModules()
  return import("./env")
}

describe("public env schema", () => {
  beforeEach(() => {
    for (const name of ORIGINAL_VARS) {
      vi.stubEnv(name, undefined)
    }
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it("uses defaults when nothing is provided", async () => {
    const { env } = await loadEnv()
    expect(env.NEXT_PUBLIC_API_MODE).toBe("mock")
    expect(env.NEXT_PUBLIC_API_BASE_URL).toBe("http://localhost:3000/api/v1")
    expect(env.NEXT_PUBLIC_APP_NAME).toBe("DataForge AI")
    expect(env.NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER).toBe(false)
    expect(env.NEXT_PUBLIC_REQUEST_TIMEOUT_MS).toBe(15000)
  })

  it("parses provided values", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_MODE", "real")
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.com/v1")
    vi.stubEnv("NEXT_PUBLIC_APP_NAME", "Forge")
    vi.stubEnv("NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER", "true")
    vi.stubEnv("NEXT_PUBLIC_REQUEST_TIMEOUT_MS", "20000")

    const { env } = await loadEnv()
    expect(env.NEXT_PUBLIC_API_MODE).toBe("real")
    expect(env.NEXT_PUBLIC_API_BASE_URL).toBe("https://api.example.com/v1")
    expect(env.NEXT_PUBLIC_APP_NAME).toBe("Forge")
    expect(env.NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER).toBe(true)
    expect(env.NEXT_PUBLIC_REQUEST_TIMEOUT_MS).toBe(20000)
  })

  it("throws when API base URL is invalid", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "not-a-url")

    await expect(loadEnv()).rejects.toThrow(
      /Invalid public environment configuration/
    )
  })

  it("throws when timeout is not a positive integer", async () => {
    vi.stubEnv("NEXT_PUBLIC_REQUEST_TIMEOUT_MS", "abc")

    await expect(loadEnv()).rejects.toThrow(
      /Invalid public environment configuration/
    )
  })
})
