import { sql } from "drizzle-orm";
import { Hono } from "hono";

import { db } from "../db";
import type { AppEnv } from "../types";

export const health = new Hono<AppEnv>().get("/", async (c) => {
  const started = performance.now();
  try {
    await db.execute(sql`select 1`);
    return c.json({ status: "ok", database: "ok", latencyMs: Math.round(performance.now() - started) });
  } catch {
    return c.json({ status: "degraded", database: "unreachable" }, 503);
  }
});
