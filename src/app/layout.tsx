import type { Metadata } from "next"

import "@/app/styles/globals.css"

export const metadata: Metadata = {
  title: "DataForge AI",
  description: "Dataset workspace UI for governed ML dataset preparation."
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
