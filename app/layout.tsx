import { AppProviders } from "@/application/providers"
import "@/application/styles/globals.css"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "DataForge AI",
  description: "Dataset workspace UI for governed ML dataset preparation."
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
