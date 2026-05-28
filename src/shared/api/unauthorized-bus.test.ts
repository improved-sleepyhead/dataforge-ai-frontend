import { afterEach, describe, expect, it, vi } from "vitest"

import { AppApiError } from "./error"
import {
  clearUnauthorizedSubscribers,
  emitUnauthorized,
  subscribeUnauthorized
} from "./unauthorized-bus"

afterEach(() => {
  clearUnauthorizedSubscribers()
})

describe("unauthorized bus", () => {
  it("notifies subscribers", () => {
    const handler = vi.fn()
    subscribeUnauthorized(handler)

    const err = new AppApiError({
      status: 401,
      code: "UNAUTHENTICATED",
      message: "expired"
    })
    emitUnauthorized(err)
    expect(handler).toHaveBeenCalledWith(err)
  })

  it("supports multiple subscribers", () => {
    const a = vi.fn()
    const b = vi.fn()
    subscribeUnauthorized(a)
    subscribeUnauthorized(b)

    emitUnauthorized(
      new AppApiError({
        status: 401,
        code: "UNAUTHENTICATED",
        message: "x"
      })
    )

    expect(a).toHaveBeenCalledOnce()
    expect(b).toHaveBeenCalledOnce()
  })

  it("unsubscribe stops further notifications", () => {
    const handler = vi.fn()
    const unsubscribe = subscribeUnauthorized(handler)
    unsubscribe()

    emitUnauthorized(
      new AppApiError({
        status: 401,
        code: "UNAUTHENTICATED",
        message: "x"
      })
    )
    expect(handler).not.toHaveBeenCalled()
  })

  it("isolates errors thrown in handlers", () => {
    const failing = vi.fn(() => {
      throw new Error("handler boom")
    })
    const ok = vi.fn()
    subscribeUnauthorized(failing)
    subscribeUnauthorized(ok)

    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined)
    expect(() =>
      emitUnauthorized(
        new AppApiError({
          status: 401,
          code: "UNAUTHENTICATED",
          message: "x"
        })
      )
    ).not.toThrow()
    expect(ok).toHaveBeenCalledOnce()
    consoleError.mockRestore()
  })
})
