import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";

import * as schema from "./schema";

export * from "./schema";
export { schema };
export type Database = NodePgDatabase<typeof schema>;

/** One pool per process. The API creates it once at startup. */
export function createDatabase(url: string, options: { max?: number } = {}) {
  const pool = new pg.Pool({ connectionString: url, max: options.max ?? 10, idleTimeoutMillis: 30_000 });
  const db = drizzle(pool, { schema, casing: "snake_case" });
  return { db, pool };
}
