import Image from "next/image"
import Link from "next/link"

import { env } from "@/shared/config/env"

const workflowItems = [
  "Upload signed archive",
  "Run safe analysis",
  "Review recommendations",
  "Approve and export"
]

export function WelcomePage() {
  return (
    <main className="welcome-shell">
      <header className="welcome-header" aria-label="Public navigation">
        <Image
          src="/logo-light.svg"
          alt="DataForge AI"
          width={192}
          height={41}
          priority
        />
        <Link className="secondary-link" href="/login">
          Sign in
        </Link>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <h1>Prepare governed datasets with a clear workflow.</h1>
          <p>
            {env.NEXT_PUBLIC_APP_NAME} turns upload, analysis, approval and
            export steps into one project workspace for ML and data teams.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" href="/login">
              Sign in
            </Link>
            <a className="secondary-button" href="#workflow">
              View workflow
            </a>
          </div>
        </div>

        <div
          className="workflow-panel"
          id="workflow"
          aria-label="Dataset workflow"
        >
          <div className="workflow-panel-header">
            <Image
              src="/icon-light.svg"
              alt=""
              width={40}
              height={40}
              aria-hidden="true"
            />
            <div>
              <p className="eyebrow">Project workspace</p>
              <h2>DatasetVersion flow</h2>
            </div>
          </div>
          <ol className="workflow-list">
            {workflowItems.map((item, index) => (
              <li key={item}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  )
}
