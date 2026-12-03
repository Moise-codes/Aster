import { randomUUID } from "node:crypto";

import { createMiddleware } from "hono/factory";

import { auth } from "../auth";
import { unauthorized } from "../lib/errors";
import { log } from "../lib/logger";
import type { AppEnv } from "../types";

/** Tags every request with an id and logs method, path, status and duration. */
export const requestLogger = createMiddleware<AppEnv>(async (c, next) => {
  const requestId = c.req.header("x-request-id") ?? randomUUID();
  c.set("requestId", requestId);
  c.header("x-request-id", requestId);
  const start = performance.now();
  await next();
  const ms = Math.round(performance.now() - start);
  const fields = { requestId, method: c.req.method, path: c.req.path, status: c.res.status, ms };
  if (c.res.status >= 500) log.error("request failed", fields);
  else log.info("request", fields);
});

/** Loads the session (if any) from the cookie. Never rejects; use `requireUser` for that. */
export const loadSession = createMiddleware<AppEnv>(async (c, next) => {
  const result = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set("user", result?.user ?? null);
  c.set("session", result?.session ?? null);
  await next();
});

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  if (!c.get("user")) throw unauthorized();
  await next();
});
