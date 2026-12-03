import { serve } from "@hono/node-server";

import { app } from "./app";
import { pool } from "./db";
import { env } from "./env";
import { log } from "./lib/logger";

const server = serve({ fetch: app.fetch, port: env.API_PORT }, (info) => {
  log.info(`Umuhanga API listening on http://localhost:${info.port}`, { env: env.NODE_ENV });
});

/** Finish in-flight requests and close the pool before exiting. */
function shutdown(signal: string) {
  log.info(`${signal} received, shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
