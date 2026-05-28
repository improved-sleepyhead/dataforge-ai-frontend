import { z } from "zod"

const publicBooleanSchema = z
  .enum(["true", "false"])
  .default("false")
  .transform(value => value === "true")

const publicNumberSchema = (defaultValue: number) =>
  z
    .union([z.string(), z.number(), z.undefined()])
    .transform(value => {
      if (value === undefined || value === "") return defaultValue
      const parsed = typeof value === "number" ? value : Number(value)
      return Number.isFinite(parsed) ? parsed : Number.NaN
    })
    .pipe(
      z
        .number({
          error: "must be a finite number"
        })
        .int()
        .positive()
    )
    .default(defaultValue)

const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .url()
    .default("http://localhost:3000/api/v1"),
  NEXT_PUBLIC_API_MODE: z.enum(["mock", "real"]).default("mock"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("DataForge AI"),
  NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER: publicBooleanSchema,
  NEXT_PUBLIC_REQUEST_TIMEOUT_MS: publicNumberSchema(15000)
})

export type PublicEnv = z.infer<typeof publicEnvSchema>

const rawEnv = {
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER:
    process.env.NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER,
  NEXT_PUBLIC_REQUEST_TIMEOUT_MS: process.env.NEXT_PUBLIC_REQUEST_TIMEOUT_MS
}

const parsed = publicEnvSchema.safeParse(rawEnv)

if (!parsed.success) {
  const issues = parsed.error.issues
    .map(issue => `${issue.path.join(".") || "<root>"}: ${issue.message}`)
    .join("\n  - ")
  throw new Error(
    `Invalid public environment configuration:\n  - ${issues}\n` +
      `Check NEXT_PUBLIC_* variables in .env.local or process environment.`
  )
}

export const env: PublicEnv = parsed.data
