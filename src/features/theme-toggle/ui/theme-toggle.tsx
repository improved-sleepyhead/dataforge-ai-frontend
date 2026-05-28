"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { useIsMounted } from "@/shared/lib"
import { Button } from "@/shared/ui"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useIsMounted()

  const isDark = mounted && resolvedTheme === "dark"
  const nextTheme = isDark ? "light" : "dark"
  const Icon = isDark ? Sun : Moon

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={
        mounted ? `Switch to ${nextTheme} theme` : "Toggle color theme"
      }
      onClick={() => setTheme(nextTheme)}
      className="rounded-full"
      suppressHydrationWarning
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">Toggle color theme</span>
    </Button>
  )
}
