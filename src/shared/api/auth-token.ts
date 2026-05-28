/**
 * Auth token provider seam.
 *
 * The default implementation keeps the token in memory only. The real auth
 * feature will inject a different implementation via {@link setAuthTokenProvider}
 * to layer in additional persistence/refresh strategies, but JWT must never be
 * stored in localStorage from this slice.
 */
export interface AuthTokenProvider {
  getToken(): string | null
  setToken(token: string | null): void
  clear(): void
}

function createInMemoryAuthTokenProvider(): AuthTokenProvider {
  let token: string | null = null
  return {
    getToken() {
      return token
    },
    setToken(next: string | null) {
      token = next
    },
    clear() {
      token = null
    }
  }
}

let activeProvider: AuthTokenProvider = createInMemoryAuthTokenProvider()

/**
 * Stable proxy that always delegates to the currently active provider so
 * callers can hold on to a single reference even if the provider is swapped
 * later by the auth feature or a test.
 */
export const authTokenProvider: AuthTokenProvider = {
  getToken: () => activeProvider.getToken(),
  setToken: (token: string | null) => {
    activeProvider.setToken(token)
  },
  clear: () => {
    activeProvider.clear()
  }
}

export function setAuthTokenProvider(provider: AuthTokenProvider): void {
  activeProvider = provider
}

/**
 * Resets the default in-memory provider. Mostly useful from tests.
 */
export function resetAuthTokenProvider(): void {
  activeProvider = createInMemoryAuthTokenProvider()
}
