import { z } from "zod"

const publicBooleanSchema = z
  .enum(["true", "false"])
  .default("false")
  .transform(value => value === "true")

const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .url()
    .default("http://localhost:3000/api/v1"),
  NEXT_PUBLIC_API_MODE: z.enum(["mock", "real"]).default("mock"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("DataForge AI"),
  NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER: publicBooleanSchema
})

export const env = publicEnvSchema.parse({
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER:
    process.env.NEXT_PUBLIC_ENABLE_DEV_ROLE_SWITCHER
})

export type PublicEnv = z.infer<typeof publicEnvSchema>
