import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google"

import { AppProviders } from "@/application/providers"
import "@/application/styles/globals.css"

import type { Metadata } from "next"

const fontSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans"
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono"
})

const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  variable: "--font-bricolage"
})

export const metadata: Metadata = {
  title: "DataForge AI",
  description: "Dataset workspace UI for governed ML dataset preparation."
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontSans.variable} ${fontMono.variable} ${fontDisplay.variable}`}
    >
      <body className="bg-background text-foreground font-sans antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
