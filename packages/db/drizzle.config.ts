import path from "node:path";

import { defineConfig } from "drizzle-kit";

// One .env at the repository root configures the API and the database tooling.
try {
  process.loadEnvFile(path.resolve(__dirname, "../../.env"));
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
