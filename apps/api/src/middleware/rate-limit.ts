import { createMiddleware } from "hono/factory";
import { Redis } from "ioredis";

import { env } from "../env";
import { HttpError } from "../lib/errors";
import { log } from "../lib/logger";
import type { AppEnv } from "../types";

/** Counts hits per key in a fixed window and returns the count and when the window resets. */
type Store = { hit: (key: string, windowMs: number) => Promise<{ count: number; resetAt: number }> };

function memoryStore(): Store {
  const hits = new Map<string, { count: number; resetAt: number }>();
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, 60_000).unref();
  return {
    async hit(key, windowMs) {
      const now = Date.now();
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        const fresh = { count: 1, resetAt: now + windowMs };
        hits.set(key, fresh);
        return fresh;
      }
      entry.count++;
      return entry;
    },
  };
}

/** Shared across API instances, so limits hold when there is more than one. */
function redisStore(url: string): Store {
  const redis = new Redis(url, { maxRetriesPerRequest: 2, enableOfflineQueue: false, lazyConnect: false });
  redis.on("error", (error) => log.warn("redis error", { error: String(error) }));
  return {
    async hit(key, windowMs) {
      const results = await redis.multi().incr(key).pexpire(key, windowMs, "NX").pttl(key).exec();
      const count = Number(results?.[0]?.[1] ?? 1);
      const ttl = Number(results?.[2]?.[1] ?? windowMs);
      return { count, resetAt: Date.now() + (ttl > 0 ? ttl : windowMs) };
    },
  };
}

const store: Store = env.REDIS_URL ? redisStore(env.REDIS_URL) : memoryStore();
const fallback = memoryStore();

export function rateLimit({ windowMs, max, name }: { windowMs: number; max: number; name: string }) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const who = c.get("user")?.id ?? c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
    const key = `umuhanga:rl:${name}:${who}`;
    // If Redis is unreachable, limit in memory rather than letting everything through.
    const { count, resetAt } = await store.hit(key, windowMs).catch(() => fallback.hit(key, windowMs));
    if (count > max) {
      c.header("retry-after", String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))));
      throw new HttpError(429, "rate_limited", "Too many requests. Please slow down.");
    }
    await next();
  });
}
