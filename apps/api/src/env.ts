import { z } from "zod";

/** Empty strings in .env mean "not set", so optional features stay off instead of failing validation. */
const optional = <T extends z.ZodType>(schema: T) => z.preprocess((v) => (v === "" ? undefined : v), schema.optional());
const flag = z.preprocess((v) => (v === "" || v === undefined ? undefined : v === "true" || v === "1"), z.boolean().optional());

/** Configuration is validated once at startup; the server refuses to boot with bad config. */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.url(),
  WEB_ORIGIN: z.url().default("http://localhost:3000"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),

  // Accounts
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  GOOGLE_CLIENT_ID: optional(z.string()),
  GOOGLE_CLIENT_SECRET: optional(z.string()),
  GITHUB_CLIENT_ID: optional(z.string()),
  GITHUB_CLIENT_SECRET: optional(z.string()),

  // Email (any SMTP server). Without it, emails are written to the log.
  SMTP_URL: optional(z.string()),
  MAIL_FROM: z.string().default("Umuhanga <no-reply@umuhanga.com>"),
  CONTACT_INBOX: optional(z.email()),

  // Agent
  ANTHROPIC_API_KEY: optional(z.string()),
  /** 32+ characters used to encrypt keys people store in settings. Falls back to BETTER_AUTH_SECRET. */
  ENCRYPTION_KEY: optional(z.string().min(32)),

  // Project runtime (terminal and preview)
  RUNTIME_MODE: z.enum(["off", "local", "docker"]).default("off"),
  RUNTIME_DIR: z.string().default(".runtime/workspaces"),
  RUNTIME_IMAGE: z.string().default("umuhanga-runtime:latest"),
  RUNTIME_SHELL: z.string().default("bash"),
  /** Local mode runs commands as the API's own user. It is refused in production unless this is set. */
  RUNTIME_ALLOW_LOCAL_IN_PRODUCTION: flag,
  PREVIEW_PORT: z.coerce.number().int().positive().default(4100),
  PREVIEW_ORIGIN: z.url().default("http://localhost:4100"),
  /** Where browsers open the terminal socket. Defaults to the API itself. */
  PUBLIC_API_URL: z.url().default("http://localhost:4000"),

  // Rate limiting across several API instances
  REDIS_URL: optional(z.string()),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment configuration:");
  for (const issue of parsed.error.issues) console.error(`  ${issue.path.join(".")}: ${issue.message}`);
  process.exit(1);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === "production";

export const features = {
  google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
  email: Boolean(env.SMTP_URL),
  agent: Boolean(env.ANTHROPIC_API_KEY),
  runtime: env.RUNTIME_MODE !== "off" && !(env.RUNTIME_MODE === "local" && isProduction && !env.RUNTIME_ALLOW_LOCAL_IN_PRODUCTION),
};
