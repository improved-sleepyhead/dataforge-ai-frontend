import { describe, expect, it } from "vitest"

import { createQueryKeyFactory } from "./query-keys"

describe("createQueryKeyFactory", () => {
  const datasetKeys = createQueryKeyFactory("datasets")

  it("exposes a stable namespace tuple", () => {
    expect(datasetKeys.all).toEqual(["datasets"])
  })

  it("creates equal keys for equal inputs", () => {
    const a = datasetKeys.list({ projectId: "p1", page: 1 })
    const b = datasetKeys.list({ projectId: "p1", page: 1 })
    expect(a).toEqual(b)
  })

  it("creates different keys for different inputs", () => {
    const a = datasetKeys.list({ projectId: "p1", page: 1 })
    const b = datasetKeys.list({ projectId: "p1", page: 2 })
    expect(a).not.toEqual(b)
  })

  it("supports detail and nested scopes", () => {
    expect(datasetKeys.detail("dv-1")).toEqual(["datasets", "detail", "dv-1"])
    expect(datasetKeys.nested("versions")).toEqual(["datasets", "versions"])
    expect(datasetKeys.nested("versions", { datasetId: "d1" })).toEqual([
      "datasets",
      "versions",
      { datasetId: "d1" }
    ])
  })

  it("uses the provided namespace as the first segment", () => {
    const jobKeys = createQueryKeyFactory("jobs")
    expect(jobKeys.detail("job-1")[0]).toBe("jobs")
  })
})
