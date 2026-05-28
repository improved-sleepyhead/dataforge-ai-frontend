"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => undefined
const getServerSnapshot = () => false
const getSnapshot = () => true

/**
 * Returns `false` on the server and the first client render, then `true` once
 * React commits on the client. Uses `useSyncExternalStore` so it does not
 * trigger an extra render cycle from `useEffect(() => setState(true), [])`,
 * which the React 19 lint rules flag as a cascading render.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
