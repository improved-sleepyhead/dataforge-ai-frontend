"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import dynamic from "next/dynamic"
import { useState } from "react"

import { AppApiError } from "@/shared/api"

import type { ReactNode } from "react"

const ReactQueryDevtools =
  process.env.NODE_ENV === "production"
    ? null
    : dynamic(
        () =>
          import("@tanstack/react-query-devtools").then(
            module => module.ReactQueryDevtools
          ),
        { ssr: false }
      )

/**
 * Status codes that should never be retried automatically. 401/403 should
 * redirect to login; 404/422 are deterministic outcomes that retrying will
 * not change.
 */
const NON_RETRYABLE_STATUSES = new Set([401, 403, 404, 422])

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (
    error instanceof AppApiError &&
    NON_RETRYABLE_STATUSES.has(error.status)
  ) {
    return false
  }
  return failureCount < 2
}

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry
      },
      mutations: {
        retry: 0
      }
    }
  })
}

interface QueryProviderProps {
  children: ReactNode
}

/**
 * Browser-stable QueryClient wired into the app shell. Following the React
 * Query App Router guidance, the client is created via `useState` so it
 * survives re-renders but is not shared between independent app trees.
 */
export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {ReactQueryDevtools ? <ReactQueryDevtools initialIsOpen={false} /> : null}
    </QueryClientProvider>
  )
}
