import { createDatabase } from "@umuhanga/db";

import { env } from "./env";

export const { db, pool } = createDatabase(env.DATABASE_URL);
