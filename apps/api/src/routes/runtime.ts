import { Hono } from "hono";
import { z } from "zod";

import { env, features } from "../env";
import { signTicket } from "../lib/crypto";
import { HttpError } from "../lib/errors";
import { ownedProject } from "../lib/projects";
import { parseBody } from "../lib/validate";
import { rateLimit } from "../middleware/rate-limit";
import { requireUser } from "../middleware/request";
import type { PreviewTicket } from "../runtime/preview";
import type { TerminalTicket } from "../runtime/terminal";
import type { AppEnv } from "../types";

const PreviewRequest = z.object({ port: z.number().int().min(0).max(65535).default(0) });

function requireRuntime() {
  if (!features.runtime) {
    throw new HttpError(503, "runtime_unavailable", "Terminals and previews aren't enabled on this server. Set RUNTIME_MODE to turn them on.");
  }
}

export const runtimeRoutes = new Hono<AppEnv>()
  .use("*", requireUser)

  .get("/:id/runtime", async (c) => {
    await ownedProject(c.req.param("id"), c.get("user")!.id);
    return c.json({ enabled: features.runtime, mode: features.runtime ? env.RUNTIME_MODE : "off" });
  })

  /** A one-minute ticket for opening the terminal socket. */
  .post("/:id/runtime/terminal", rateLimit({ name: "terminal", windowMs: 60_000, max: 20 }), async (c) => {
    requireRuntime();
    const user = c.get("user")!;
    const project = await ownedProject(c.req.param("id"), user.id);
    const ticket = signTicket<TerminalTicket>({ k: "term", p: project.id, u: user.id }, 60);
    const url = new URL("/api/v1/runtime/terminal", env.PUBLIC_API_URL);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    url.searchParams.set("ticket", ticket);
    return c.json({ url: url.toString() });
  })

  /** A link that opens the project's preview on the preview origin. Port 0 serves the files as a static site. */
  .post("/:id/runtime/preview", async (c) => {
    requireRuntime();
    const user = c.get("user")!;
    const project = await ownedProject(c.req.param("id"), user.id);
    const { port } = await parseBody(c, PreviewRequest);
    if (port !== 0 && port < 1024) throw new HttpError(422, "invalid_port", "Use a port from 1024 to 65535.");
    const ticket = signTicket<PreviewTicket>({ k: "preview", p: project.id, u: user.id, port }, 60 * 60 * 12);
    const url = new URL("/__umuhanga/open", env.PREVIEW_ORIGIN);
    url.searchParams.set("ticket", ticket);
    return c.json({ url: url.toString(), origin: env.PREVIEW_ORIGIN });
  });
