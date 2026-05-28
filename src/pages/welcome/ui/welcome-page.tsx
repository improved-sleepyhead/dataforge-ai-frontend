import { ArrowRight, ShieldCheck, Sparkles, Workflow } from "lucide-react"
import Link from "next/link"

import { ThemeToggle } from "@/features/theme-toggle"
import { env } from "@/shared/config/env"
import {
  Badge,
  BrandIcon,
  BrandLogo,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/shared/ui"

const workflowSteps = [
  {
    label: "Upload signed archive",
    hint: "Direct-to-storage signed PUT, no proxying."
  },
  {
    label: "Run safe analysis",
    hint: "ANALYZE_ONLY never mutates your dataset."
  },
  {
    label: "Review recommendations",
    hint: "Reason codes, blockers and method candidates."
  },
  {
    label: "Approve and export",
    hint: "Privacy/quality gates before training-ready."
  }
] as const

const principles = [
  {
    icon: Sparkles,
    title: "Analysis-first",
    body: "Every dataset starts with a non-destructive analysis pass before any change."
  },
  {
    icon: ShieldCheck,
    title: "Approve before changes",
    body: "Privacy and quality reviewers must approve risky actions before execution."
  },
  {
    icon: Workflow,
    title: "Mock-friendly demos",
    body: "Run the full workflow without a backend through deterministic mock mode."
  }
] as const

export function WelcomePage() {
  return (
    <div className="bg-dot-grid relative min-h-svh">
      <div className="mx-auto flex min-h-svh w-full max-w-6xl flex-col px-6 sm:px-8">
        <header className="flex h-20 items-center justify-between gap-6">
          <Link
            href="/"
            aria-label={`${env.NEXT_PUBLIC_APP_NAME} home`}
            className="inline-flex"
          >
            <BrandLogo priority className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/login">
                Open workspace
                <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-16 pt-10 pb-20 sm:pt-16">
          <section className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="flex flex-col gap-8">
              <Badge variant="outline" className="w-fit gap-2 px-3 py-1">
                <span className="bg-primary inline-block h-1.5 w-1.5 rounded-full" />
                Project workspace for governed datasets
              </Badge>
              <h1 className="font-display text-foreground text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl lg:text-[5rem]">
                Prepare governed datasets with a clear workflow.
              </h1>
              <p className="text-muted-foreground max-w-xl text-lg leading-relaxed">
                {env.NEXT_PUBLIC_APP_NAME} turns upload, analysis, approval and
                export into one project workspace for ML and data teams. No
                guessing what to do next.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/login">
                    Sign in
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="#workflow">Explore workflow</a>
                </Button>
              </div>
            </div>

            <Card
              id="workflow"
              className="border-border/70 bg-card/80 supports-[backdrop-filter]:bg-card/60 relative overflow-hidden shadow-xl backdrop-blur"
            >
              <div
                aria-hidden="true"
                className="from-primary/15 pointer-events-none absolute inset-x-0 -top-24 h-48 bg-gradient-to-b to-transparent"
              />
              <CardHeader className="relative flex flex-row items-center gap-4">
                <BrandIcon size={44} className="h-11 w-11" />
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-widest uppercase">
                    Project workspace
                  </p>
                  <CardTitle className="font-display text-2xl">
                    DatasetVersion flow
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="relative">
                <ol className="grid gap-3">
                  {workflowSteps.map((step, index) => (
                    <li
                      key={step.label}
                      className="bg-secondary/60 hover:bg-secondary group flex items-start gap-4 rounded-lg p-4 transition-colors"
                    >
                      <Badge
                        variant="outline"
                        className="border-primary/30 text-primary mt-0.5 h-7 w-7 shrink-0 rounded-full font-mono text-xs"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </Badge>
                      <div className="flex flex-col gap-1">
                        <span className="text-foreground text-sm font-semibold">
                          {step.label}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {step.hint}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </section>

          <section
            aria-labelledby="principles-title"
            className="flex flex-col gap-6"
          >
            <h2
              id="principles-title"
              className="font-display text-foreground text-2xl font-semibold tracking-tight"
            >
              Built around three product principles
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {principles.map(({ icon: Icon, title, body }) => (
                <Card
                  key={title}
                  className="border-border/70 bg-card/70 supports-[backdrop-filter]:bg-card/50 backdrop-blur"
                >
                  <CardHeader className="flex flex-row items-start gap-3">
                    <span className="bg-accent text-accent-foreground inline-flex h-9 w-9 items-center justify-center rounded-lg">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-1">
                      <CardTitle className="text-base">{title}</CardTitle>
                      <CardDescription className="leading-relaxed">
                        {body}
                      </CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
