import { createMiddleware } from "hono/factory";

import { HttpError } from "../lib/errors";
import type { AppEnv } from "../types";

/**
 * Fixed-window limiter kept in memory, keyed by user or client address.
 * Good for a single API instance; moves to Redis when we run more than one.
 */
export function rateLimit({ windowMs, max, name }: { windowMs: number; max: number; name: string }) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, windowMs).unref();

  return createMiddleware<AppEnv>(async (c, next) => {
    const who = c.get("user")?.id ?? c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
    const key = `${name}:${who}`;
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) hits.set(key, { count: 1, resetAt: now + windowMs });
    else if (++entry.count > max) {
      c.header("retry-after", String(Math.ceil((entry.resetAt - now) / 1000)));
      throw new HttpError(429, "rate_limited", "Too many requests. Please slow down.");
    }
    await next();
  });
}
