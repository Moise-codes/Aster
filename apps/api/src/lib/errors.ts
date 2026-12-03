import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ZodError } from "zod";

/** Errors thrown on purpose. Anything else becomes a generic 500 with no internals leaked. */
export class HttpError extends Error {
  constructor(
    public status: ContentfulStatusCode,
    public code: string,
    message: string,
    public issues?: { path: string; message: string }[],
  ) {
    super(message);
  }
}

export const notFound = (what = "Resource") => new HttpError(404, "not_found", `${what} not found.`);
export const unauthorized = () => new HttpError(401, "unauthorized", "Sign in to continue.");
export const conflict = (message: string) => new HttpError(409, "conflict", message);

export function validationError(error: ZodError) {
  return new HttpError(
    422,
    "validation_failed",
    "Some fields need attention.",
    error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
  );
}
