import { Hono } from "hono";

import { contactMessages, releaseSignups } from "@umuhanga/db";
import { contactInput, releaseSignupInput } from "@umuhanga/shared";

import { db } from "../db";
import { log } from "../lib/logger";
import { emails } from "../lib/mail";
import { parseBody } from "../lib/validate";
import { rateLimit } from "../middleware/rate-limit";
import type { AppEnv } from "../types";

export const formRoutes = new Hono<AppEnv>()
  .use("*", rateLimit({ name: "forms", windowMs: 60_000, max: 5 }))

  .post("/contact", async (c) => {
    const input = await parseBody(c, contactInput);
    await db.insert(contactMessages).values(input);
    log.info("contact message received", { topic: input.topic });
    // The message is already stored, so a mail failure must not fail the visitor's request.
    emails.contactNotice(input).catch(() => undefined);
    return c.json({ ok: true }, 201);
  })

  .post("/release-signup", async (c) => {
    const input = await parseBody(c, releaseSignupInput);
    // Signing up twice is not an error for the visitor.
    await db.insert(releaseSignups).values({ email: input.email.toLowerCase(), platform: input.platform }).onConflictDoNothing();
    return c.json({ ok: true }, 201);
  });
