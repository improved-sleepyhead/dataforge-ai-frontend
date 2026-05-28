import type { AppApiError } from "./error"

type UnauthorizedHandler = (error: AppApiError) => void

const handlers = new Set<UnauthorizedHandler>()

/**
 * Subscribe to "unauthorized" signals from the API client. Returns an
 * unsubscribe function. The auth feature uses this to clear sensitive client
 * state and redirect to /login.
 */
export function subscribeUnauthorized(
  handler: UnauthorizedHandler
): () => void {
  handlers.add(handler)
  return () => {
    handlers.delete(handler)
  }
}

/**
 * Emit an unauthorized event. Called from the API client when a 401 response
 * is observed so it can stay decoupled from auth feature internals.
 */
export function emitUnauthorized(error: AppApiError): void {
  for (const handler of handlers) {
    try {
      handler(error)
    } catch (handlerError) {
      console.error("[unauthorized-bus] handler threw:", handlerError)
    }
  }
}

/**
 * Mostly useful from tests to guarantee a clean slate between cases.
 */
export function clearUnauthorizedSubscribers(): void {
  handlers.clear()
}
