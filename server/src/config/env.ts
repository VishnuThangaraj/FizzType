import "dotenv/config";
import { z } from "zod";

const emptyToUndefined = (val: unknown): unknown =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(6969),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5153"),
  MONGO_URI: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  SKIP_DB: z.preprocess(emptyToUndefined, z.enum(["true", "false"]).optional()),
  REDIS_URL: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  JWT_ACCESS_SECRET: z.preprocess(
    emptyToUndefined,
    z.string().min(16).default("dev-access-secret-change-in-production"),
  ),
  JWT_REFRESH_SECRET: z.preprocess(
    emptyToUndefined,
    z.string().min(16).default("dev-refresh-secret-change-in-production"),
  ),
  GOOGLE_CLIENT_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  GOOGLE_CLIENT_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  GOOGLE_CALLBACK_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  SMTP_HOST: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  SMTP_USER: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_PASS: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_FROM: z.preprocess(emptyToUndefined, z.string().optional()),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid server environment configuration: ${issues}`);
  }
  return parsed.data;
}

export const env: Env = loadEnv();
