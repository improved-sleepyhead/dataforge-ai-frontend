# dataforge-ai-frontend

Next.js App Router frontend for the DataForge AI dataset workspace.

## Requirements

- Node.js 24.x or compatible current LTS
- pnpm 11.x

## Local Development

Install dependencies:

```bash
pnpm install
```

Run the app in mock API mode:

```bash
NEXT_PUBLIC_API_MODE=mock pnpm dev
```

Run the app against a real NestJS backend:

```bash
NEXT_PUBLIC_API_MODE=real NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1 pnpm dev
```

Open http://localhost:3000.

## API Modes

`NEXT_PUBLIC_API_MODE=mock` is the default local mode. It is reserved for the
frontend mock API foundation, so the UI can run without a backend.

`NEXT_PUBLIC_API_MODE=real` sends requests to the NestJS Backend Control Plane
under `NEXT_PUBLIC_API_BASE_URL`. The frontend must not call Python/FastAPI or
object storage directly, except for backend-issued signed upload/download URLs.

## Environment

Copy `.env.example` when local overrides are needed. Only public
`NEXT_PUBLIC_*` values belong in this repository. Do not add secrets, JWTs,
object-storage credentials or customer data.

## Scripts

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm typecheck
pnpm test
pnpm format
pnpm format:check
```

## Architecture Notes

- Next.js route files live in root `app/`.
- Root `pages/README.md` is a placeholder only (Pages Router is not used).
- Application source lives under `src/`.
- `src/application` is the app-like FSD layer for providers/config/styles.
- `@/*` resolves to `src/*`.
- FSD boundaries are enforced through ESLint guardrails and will be expanded as
  slices are added.

## FSD Boundary Guardrails

- Root `app/*` files are thin route wrappers and must not contain business logic.
- `src/pages` composes route screens, `src/widgets` composes blocks, `src/features` owns actions, `src/entities` owns domain logic, `src/shared` owns infra/primitives.
- `src/shared/ui` contains only low-level UI primitives. DataForge domain cards/workflow widgets must live in entities/features/widgets.
- `src/shared/api` stays transport-only (client, error normalization, request wiring) and must not contain dataset/action-plan business rules.
- `src/shared/mocks` is the only place for mock fixtures and handlers; pages/widgets/features/entities must consume data through API/query layers, not direct fixture imports.
