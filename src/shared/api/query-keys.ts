/**
 * Query key factory convention used by every entity slice.
 *
 * Example:
 *
 * ```ts
 * const datasetKeys = createQueryKeyFactory("datasets")
 * datasetKeys.all                              // ["datasets"]
 * datasetKeys.list({ projectId: "p1" })        // ["datasets", "list", { projectId: "p1" }]
 * datasetKeys.detail("dv-1")                   // ["datasets", "detail", "dv-1"]
 * datasetKeys.nested("versions", { id: "p1" }) // ["datasets", "versions", { id: "p1" }]
 * ```
 */
export interface QueryKeyFactory<Namespace extends string> {
  readonly all: readonly [Namespace]
  list: <TParams = unknown>(
    params?: TParams
  ) => readonly [Namespace, "list", TParams?]
  detail: (id: string) => readonly [Namespace, "detail", string]
  nested: <TParams = unknown>(
    scope: string,
    params?: TParams
  ) => readonly [Namespace, string, TParams?]
}

export function createQueryKeyFactory<Namespace extends string>(
  namespace: Namespace
): QueryKeyFactory<Namespace> {
  const all = [namespace] as const
  return {
    all,
    list: <TParams = unknown>(params?: TParams) =>
      params === undefined
        ? ([namespace, "list"] as const)
        : ([namespace, "list", params] as const),
    detail: (id: string) => [namespace, "detail", id] as const,
    nested: <TParams = unknown>(scope: string, params?: TParams) =>
      params === undefined
        ? ([namespace, scope] as const)
        : ([namespace, scope, params] as const)
  }
}
