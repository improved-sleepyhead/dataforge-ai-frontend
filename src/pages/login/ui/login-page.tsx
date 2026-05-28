import Image from "next/image"
import Link from "next/link"

import { ThemeToggle } from "@/features/theme-toggle"
import { Button } from "@/shared/ui"

export function LoginPage() {
  return (
    <main className="login-shell">
      <section className="login-panel" aria-labelledby="login-title">
        <div className="login-panel-toolbar">
          <ThemeToggle />
        </div>
        <Image
          src="/icon-light.svg"
          alt=""
          width={48}
          height={48}
          priority
          aria-hidden="true"
        />
        <div>
          <h1 id="login-title">Sign in to DataForge AI</h1>
          <p>
            JWT login and protected workspace routing are implemented in the
            auth foundation task.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/">Back to welcome</Link>
        </Button>
      </section>
    </main>
  )
}
