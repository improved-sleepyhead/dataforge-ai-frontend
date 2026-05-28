import { ArrowLeft, Lock } from "lucide-react"
import Link from "next/link"

import { ThemeToggle } from "@/features/theme-toggle"
import {
  Badge,
  BrandIcon,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/shared/ui"

export function LoginPage() {
  return (
    <div className="bg-dot-grid relative min-h-svh">
      <header className="absolute inset-x-0 top-0 flex h-20 items-center justify-between px-6 sm:px-8">
        <Button asChild variant="ghost" size="sm">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
            Back to welcome
          </Link>
        </Button>
        <ThemeToggle />
      </header>

      <main className="mx-auto flex min-h-svh w-full max-w-md flex-col items-center justify-center px-6 py-24">
        <Card className="border-border/70 bg-card/85 supports-[backdrop-filter]:bg-card/70 w-full overflow-hidden shadow-xl backdrop-blur">
          <div
            aria-hidden="true"
            className="from-primary/20 pointer-events-none -mt-6 -mb-2 h-24 bg-gradient-to-b to-transparent"
          />
          <CardHeader className="items-center text-center">
            <BrandIcon size={56} className="mx-auto h-14 w-14" />
            <CardTitle className="font-display mt-2 text-2xl">
              Sign in to DataForge AI
            </CardTitle>
            <CardDescription className="leading-relaxed">
              JWT login is wired in the auth foundation task. Mock-mode
              credentials become available once the auth slice lands.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="text-muted-foreground bg-muted/50 border-border/70 flex items-start gap-3 rounded-md border p-3 text-xs leading-relaxed">
              <Lock
                className="text-primary mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p>
                Public routes are limited to{" "}
                <span className="text-foreground font-mono">/</span> and{" "}
                <span className="text-foreground font-mono">/login</span>.
                Everything under{" "}
                <span className="text-foreground font-mono">/app/*</span> will
                require a valid session.
              </p>
            </div>
            <div className="flex items-center justify-between">
              <Button type="button" disabled className="flex-1">
                Sign in
              </Button>
              <Badge variant="secondary" className="ml-3">
                coming soon
              </Badge>
            </div>
          </CardContent>
          <CardFooter className="text-muted-foreground justify-center text-xs">
            <span>Need access? Ask your project administrator.</span>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}
