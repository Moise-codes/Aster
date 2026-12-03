import { and, desc, eq, sql } from "drizzle-orm";
import { Hono } from "hono";

import { files, projects } from "@umuhanga/db";
import { createProjectInput, filePath, renameProjectInput, writeFileInput, type ProjectDetail, type ProjectSummary } from "@umuhanga/shared";

import { db } from "../db";
import { conflict, notFound, validationError } from "../lib/errors";
import { ownedProject, projectFiles } from "../lib/projects";
import { templateFiles } from "../lib/templates";
import { parseBody } from "../lib/validate";
import { requireUser } from "../middleware/request";
import { destroyWorkspace, writeThrough } from "../runtime/workspace";
import type { AppEnv } from "../types";

const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === "23505";

function summary(p: typeof projects.$inferSelect, fileCount: number): ProjectSummary {
  return { id: p.id, name: p.name, template: p.template, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString(), fileCount };
}

export const projectRoutes = new Hono<AppEnv>()
  .use("*", requireUser)

  .get("/", async (c) => {
    const user = c.get("user")!;
    const rows = await db
      .select({ project: projects, fileCount: sql<number>`count(${files.id})::int` })
      .from(projects)
      .leftJoin(files, eq(files.projectId, projects.id))
      .where(eq(projects.ownerId, user.id))
      .groupBy(projects.id)
      .orderBy(desc(projects.updatedAt));
    return c.json({ projects: rows.map((r) => summary(r.project, r.fileCount)) });
  })

  .post("/", async (c) => {
    const user = c.get("user")!;
    const input = await parseBody(c, createProjectInput);
    try {
      const project = await db.transaction(async (tx) => {
        const [created] = await tx.insert(projects).values({ ownerId: user.id, name: input.name, template: input.template }).returning();
        const starter = Object.entries(templateFiles[input.template]);
        if (starter.length) {
          await tx.insert(files).values(starter.map(([path, content]) => ({ projectId: created.id, path, content, size: Buffer.byteLength(content) })));
        }
        return created;
      });
      return c.json({ project: summary(project, Object.keys(templateFiles[input.template]).length) }, 201);
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict("You already have a project with that name.");
      throw e;
    }
  })

  .get("/:id", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    const fileMap = await projectFiles(project.id);
    const detail: ProjectDetail = { ...summary(project, Object.keys(fileMap).length), files: fileMap };
    return c.json({ project: detail });
  })

  .patch("/:id", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    const input = await parseBody(c, renameProjectInput);
    try {
      const [updated] = await db.update(projects).set({ name: input.name }).where(eq(projects.id, project.id)).returning();
      return c.json({ project: summary(updated, 0) });
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict("You already have a project with that name.");
      throw e;
    }
  })

  .delete("/:id", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    await db.delete(projects).where(eq(projects.id, project.id));
    await destroyWorkspace(project.id);
    return c.body(null, 204);
  })

  /** Create or replace one file. */
  .put("/:id/files", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    const input = await parseBody(c, writeFileInput);
    const size = Buffer.byteLength(input.content);
    await db
      .insert(files)
      .values({ projectId: project.id, path: input.path, content: input.content, size })
      .onConflictDoUpdate({ target: [files.projectId, files.path], set: { content: input.content, size, updatedAt: new Date() } });
    await db.update(projects).set({ updatedAt: new Date() }).where(eq(projects.id, project.id));
    await writeThrough(project.id, input.path, input.content);
    return c.json({ ok: true });
  })

  /** Delete a file, or a folder and everything under it. */
  .delete("/:id/files", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    const parsed = filePath.safeParse(c.req.query("path"));
    if (!parsed.success) throw validationError(parsed.error);
    const path = parsed.data;
    const removed = await db
      .delete(files)
      .where(and(eq(files.projectId, project.id), sql`(${files.path} = ${path} or ${files.path} like ${path.replace(/[%_]/g, "\\$&") + "/%"})`))
      .returning({ id: files.id });
    if (!removed.length) throw notFound("File");
    await db.update(projects).set({ updatedAt: new Date() }).where(eq(projects.id, project.id));
    await writeThrough(project.id, path, null);
    return c.body(null, 204);
  });
