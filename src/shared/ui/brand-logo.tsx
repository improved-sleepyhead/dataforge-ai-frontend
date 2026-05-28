"use client"

import Image from "next/image"
import { useTheme } from "next-themes"

import { cn, useIsMounted } from "@/shared/lib"

interface BrandAssetProps {
  className?: string
  priority?: boolean
}

interface BrandLogoProps extends BrandAssetProps {
  width?: number
  height?: number
  alt?: string
}

/**
 * Theme-aware brand logo. Renders a neutral light asset on the server / first
 * paint to avoid hydration mismatch, then swaps to the resolved theme variant.
 */
export function BrandLogo({
  className,
  width = 192,
  height = 41,
  alt = "DataForge AI",
  priority = false
}: BrandLogoProps) {
  const { resolvedTheme } = useTheme()
  const mounted = useIsMounted()

  const src =
    mounted && resolvedTheme === "dark" ? "/logo-dark.svg" : "/logo-light.svg"

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={cn("h-auto w-auto select-none", className)}
    />
  )
}

interface BrandIconProps extends BrandAssetProps {
  size?: number
  alt?: string
  decorative?: boolean
}

/**
 * Theme-aware brand icon. Defaults to a decorative role with empty alt text.
 */
export function BrandIcon({
  className,
  size = 40,
  alt = "",
  priority = false,
  decorative = true
}: BrandIconProps) {
  const { resolvedTheme } = useTheme()
  const mounted = useIsMounted()

  const src =
    mounted && resolvedTheme === "dark" ? "/icon-dark.svg" : "/icon-light.svg"

  return (
    <Image
      src={src}
      alt={decorative ? "" : alt}
      aria-hidden={decorative ? true : undefined}
      width={size}
      height={size}
      priority={priority}
      className={cn("select-none", className)}
    />
  )
}
