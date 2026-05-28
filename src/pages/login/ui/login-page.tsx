import Image from "next/image"
import Link from "next/link"

export function LoginPage() {
  return (
    <main className="login-shell">
      <section className="login-panel" aria-labelledby="login-title">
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
        <Link className="primary-button" href="/">
          Back to welcome
        </Link>
      </section>
    </main>
  )
}
