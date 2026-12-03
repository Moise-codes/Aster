import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // Modules read configuration at import time; tests never touch a real database.
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgres://test:test@127.0.0.1:5432/test",
      BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret-1234",
      LOG_LEVEL: "error",
    },
  },
});
