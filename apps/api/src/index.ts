import { serve } from "@hono/node-server";

import { app, injectWebSocket } from "./app";
import { pool } from "./db";
import { env, features } from "./env";
import { log } from "./lib/logger";
import { startPreviewServer } from "./runtime/preview";
import { closeAllWorkspaces } from "./runtime/workspace";

const server = serve({ fetch: app.fetch, port: env.API_PORT }, (info) => {
  log.info(`Umuhanga API listening on http://localhost:${info.port}`, { env: env.NODE_ENV, ...features });
});
injectWebSocket(server);

if (env.RUNTIME_MODE === "local" && !features.runtime) {
  log.warn("RUNTIME_MODE=local is ignored in production; set RUNTIME_ALLOW_LOCAL_IN_PRODUCTION=true or use docker");
}
const preview = features.runtime ? startPreviewServer() : null;

/** Finish in-flight requests and close the pool before exiting. */
function shutdown(signal: string) {
  log.info(`${signal} received, shutting down`);
  preview?.close();
  server.close(async () => {
    await closeAllWorkspaces();
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
