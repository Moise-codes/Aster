import { and, eq } from "drizzle-orm";

import { files, projects } from "@umuhanga/db";

import { db } from "../db";
import { notFound } from "./errors";

/** Loads a project only if it belongs to the user; never reveals other users' projects. */
export async function ownedProject(projectId: string, userId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(projectId)) throw notFound("Project");
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.ownerId, userId)))
    .limit(1);
  if (!project) throw notFound("Project");
  return project;
}

export async function projectFiles(projectId: string) {
  const rows = await db.select({ path: files.path, content: files.content }).from(files).where(eq(files.projectId, projectId));
  return Object.fromEntries(rows.map((r) => [r.path, r.content]));
}
