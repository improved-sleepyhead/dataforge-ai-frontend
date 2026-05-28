import { useQueryClient } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { QueryProvider } from "./query-provider"

function ProbeChild() {
  const client = useQueryClient()
  return <span data-testid="probe">{client ? "ready" : "missing"}</span>
}

describe("QueryProvider", () => {
  it("provides a QueryClient to descendants", () => {
    render(
      <QueryProvider>
        <ProbeChild />
      </QueryProvider>
    )
    expect(screen.getByTestId("probe").textContent).toBe("ready")
  })
})
