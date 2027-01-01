import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, { error: "DATABASE_URL wajib diisi." }),
  TICKET_ENC_KEY_VERSION: z.string().default("v1"),
  TICKET_ENC_KEY_V1: z.string().optional(),
  AUTH_SECRET: z.string().min(32).optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  NEXT_PUBLIC_SATGAS_PPKS_URL: z.url().optional(),
  NEXT_PUBLIC_SATGAS_PPKS_HOTLINE: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function readServerEnv(): ServerEnv {
  return serverEnvSchema.parse(process.env);
}
