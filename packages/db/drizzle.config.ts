import path from "node:path";

import { defineConfig } from "drizzle-kit";

// One .env at the repository root configures the API and the database tooling.
try {
  // npm runs workspace scripts from packages/db, so the root .env is two levels up.
  process.loadEnvFile(path.resolve(process.cwd(), "../../.env"));
} catch {
  /* variables may come from the environment instead */
}

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema/index.ts",
  out: "./migrations",
  dbCredentials: { url: process.env.DATABASE_URL },
  strict: true,
  verbose: true,
});
