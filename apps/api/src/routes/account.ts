import { asc, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";

import { account, conversations, files, messages, projects, user as users, userSecrets } from "@umuhanga/db";
import { anthropicKeyInput, type ServerConfig } from "@umuhanga/shared";

import { db } from "../db";
import { features } from "../env";
import { decrypt, encrypt } from "../lib/crypto";
import { parseBody } from "../lib/validate";
import { requireUser } from "../middleware/request";
import type { AppEnv } from "../types";

/** Public: what this server offers, so the web app only shows working options. */
export const configRoutes = new Hono<AppEnv>().get("/", (c) => {
  const config: ServerConfig = {
    providers: { google: features.google, github: features.github },
    email: features.email,
    agent: features.agent,
    runtime: features.runtime,
  };
  c.header("cache-control", "public, max-age=60");
  return c.json(config);
});

/** The person's own Anthropic key, if they stored one. */
export async function userAnthropicKey(userId: string) {
  const [row] = await db.select({ key: userSecrets.anthropicKey }).from(userSecrets).where(eq(userSecrets.userId, userId)).limit(1);
  if (!row?.key) return null;
  try {
    return decrypt(row.key);
  } catch {
    return null; // the encryption key changed; the person can store the key again
  }
}

export const accountRoutes = new Hono<AppEnv>()
  .use("*", requireUser)

  .get("/keys", async (c) => {
    const key = await userAnthropicKey(c.get("user")!.id);
    return c.json({ anthropic: key ? { set: true, hint: `…${key.slice(-4)}` } : { set: false, hint: null }, serverKey: features.agent });
  })

  .put("/keys/anthropic", async (c) => {
    const user = c.get("user")!;
    const { key } = await parseBody(c, anthropicKeyInput);
    const sealed = encrypt(key);
    await db
      .insert(userSecrets)
      .values({ userId: user.id, anthropicKey: sealed })
      .onConflictDoUpdate({ target: userSecrets.userId, set: { anthropicKey: sealed, updatedAt: new Date() } });
    return c.json({ set: true, hint: `…${key.slice(-4)}` });
  })

  /** Everything stored for the person, as one JSON download. Secrets and tokens are left out. */
  .get("/export", async (c) => {
    const userId = c.get("user")!.id;
    const [profile] = await db
      .select({ id: users.id, name: users.name, email: users.email, emailVerified: users.emailVerified, createdAt: users.createdAt })
      .from(users)
      .where(eq(users.id, userId));
    const linked = await db.select({ provider: account.providerId, createdAt: account.createdAt }).from(account).where(eq(account.userId, userId));
    const ownProjects = await db.select().from(projects).where(eq(projects.ownerId, userId)).orderBy(asc(projects.createdAt));
    const ids = ownProjects.map((p) => p.id);
    const fileRows = ids.length ? await db.select({ projectId: files.projectId, path: files.path, content: files.content }).from(files).where(inArray(files.projectId, ids)) : [];
    const conversationRows = ids.length ? await db.select().from(conversations).where(inArray(conversations.projectId, ids)) : [];
    const messageRows = conversationRows.length
      ? await db.select().from(messages).where(inArray(messages.conversationId, conversationRows.map((cv) => cv.id))).orderBy(asc(messages.createdAt))
      : [];

    const body = {
      exportedAt: new Date().toISOString(),
      profile,
      connectedAccounts: linked,
      projects: ownProjects.map((p) => ({
        id: p.id,
        name: p.name,
        template: p.template,
        githubRepo: p.githubRepo,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        files: Object.fromEntries(fileRows.filter((f) => f.projectId === p.id).map((f) => [f.path, f.content])),
        conversations: conversationRows
          .filter((cv) => cv.projectId === p.id)
          .map((cv) => ({
            title: cv.title,
            createdAt: cv.createdAt,
            messages: messageRows.filter((m) => m.conversationId === cv.id).map((m) => ({ role: m.role, parts: m.parts, createdAt: m.createdAt })),
          })),
      })),
    };
    c.header("content-disposition", `attachment; filename="umuhanga-export-${new Date().toISOString().slice(0, 10)}.json"`);
    c.header("cache-control", "no-store");
    return c.json(body);
  })

  .delete("/keys/anthropic", async (c) => {
    await db.update(userSecrets).set({ anthropicKey: null }).where(eq(userSecrets.userId, c.get("user")!.id));
    return c.body(null, 204);
  });
