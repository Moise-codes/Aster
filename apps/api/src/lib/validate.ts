import type { Context } from "hono";
import type { z } from "zod";

import { HttpError, validationError } from "./errors";

/** Parses a JSON body against a shared schema, throwing a 422 with field issues on failure. */
export async function parseBody<T extends z.ZodType>(c: Context, schema: T): Promise<z.infer<T>> {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    throw new HttpError(400, "invalid_json", "Request body must be valid JSON.");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw validationError(result.error);
  return result.data;
}
