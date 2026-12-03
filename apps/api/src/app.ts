import { createNodeWebSocket } from "@hono/node-ws";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";

import { auth } from "./auth";
import { env } from "./env";
import { HttpError } from "./lib/errors";
import { log } from "./lib/logger";
import { loadSession, requestLogger } from "./middleware/request";
import { accountRoutes, configRoutes } from "./routes/account";
import { agentRoutes } from "./routes/agent";
import { formRoutes } from "./routes/forms";
import { githubRoutes } from "./routes/github";
import { health } from "./routes/health";
import { projectRoutes } from "./routes/projects";
import { runtimeRoutes } from "./routes/runtime";
import { terminalHandler } from "./runtime/terminal";
import type { AppEnv } from "./types";

export const app = new Hono<AppEnv>();
export const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app });

app.use("*", requestLogger);
app.use("*", secureHeaders());

// Terminal sockets authenticate with a signed ticket, so they skip the cookie and body middleware.
app.get("/api/v1/runtime/terminal", terminalHandler(upgradeWebSocket));

app.use(
  "/api/*",
  cors({ origin: [env.WEB_ORIGIN], credentials: true, allowHeaders: ["content-type", "x-request-id"], maxAge: 600 }),
);
app.use("/api/*", bodyLimit({ maxSize: 2 * 1024 * 1024, onError: (c) => c.json({ error: { code: "payload_too_large", message: "Request body is too large." } }, 413) }));

// Better Auth owns everything under /api/auth.
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.use("/api/v1/*", loadSession);
app.route("/api/health", health);
app.route("/api/v1/config", configRoutes);
app.route("/api/v1/account", accountRoutes);
app.route("/api/v1/projects", projectRoutes);
app.route("/api/v1/projects", agentRoutes);
app.route("/api/v1/projects", runtimeRoutes);
app.route("/api/v1/github", githubRoutes);
app.route("/api/v1/forms", formRoutes);

app.notFound((c) => c.json({ error: { code: "not_found", message: "No such endpoint." } }, 404));

app.onError((err, c) => {
  if (err instanceof HttpError) {
    return c.json({ error: { code: err.code, message: err.message, ...(err.issues ? { issues: err.issues } : {}) } }, err.status);
  }
  log.error("unhandled error", { requestId: c.get("requestId"), error: err.message, stack: err.stack });
  return c.json({ error: { code: "internal", message: "Something went wrong on our side." } }, 500);
});
