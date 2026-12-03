import { and, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { files, projects } from "@umuhanga/db";
import { projectName, type GitHubRepo, type SourceControlState } from "@umuhanga/shared";

import { db } from "../db";
import { features } from "../env";
import { gitBlobSha } from "../lib/crypto";
import { HttpError } from "../lib/errors";
import { commitChanges, downloadTree, gh, githubConnection, headCommit, repoPattern, requireGitHub } from "../lib/github";
import { ownedProject, projectFiles } from "../lib/projects";
import { parseBody } from "../lib/validate";
import { rateLimit } from "../middleware/rate-limit";
import { requireUser } from "../middleware/request";
import { writeThrough } from "../runtime/workspace";
import type { AppEnv } from "../types";

const ImportInput = z.object({ repo: z.string().regex(repoPattern, "Use owner/name."), branch: z.string().max(255).optional(), name: projectName.optional() });
const PublishInput = z.object({ name: z.string().regex(/^[A-Za-z0-9._-]{1,100}$/, "Use letters, numbers, dots, dashes and underscores."), private: z.boolean().default(true) });
const PushInput = z.object({ message: z.string().trim().min(1, "Write a commit message.").max(5000) });
const PullInput = z.object({ overwrite: z.boolean().default(false) });

type ProjectRow = typeof projects.$inferSelect;

/** Changes between the project's files and what they were at the last sync. */
function diff(current: Record<string, string>, snapshot: Record<string, string>) {
  const changes: SourceControlState["changes"] = [];
  for (const [path, content] of Object.entries(current)) {
    if (path.endsWith(".gitkeep")) continue;
    const before = snapshot[path];
    if (!before) changes.push({ path, status: "added" });
    else if (before !== gitBlobSha(content)) changes.push({ path, status: "modified" });
  }
  for (const path of Object.keys(snapshot)) if (!(path in current)) changes.push({ path, status: "deleted" });
  return changes.sort((a, b) => a.path.localeCompare(b.path));
}

const snapshotOf = (fileMap: Record<string, string>) =>
  Object.fromEntries(Object.entries(fileMap).filter(([p]) => !p.endsWith(".gitkeep")).map(([p, c]) => [p, gitBlobSha(c)]));

async function uniqueProjectName(userId: string, base: string) {
  const slug = (base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "project").slice(0, 40);
  const taken = new Set((await db.select({ name: projects.name }).from(projects).where(eq(projects.ownerId, userId))).map((r) => r.name));
  if (!taken.has(slug)) return slug;
  for (let i = 2; i < 1000; i++) if (!taken.has(`${slug}-${i}`)) return `${slug}-${i}`;
  throw new HttpError(409, "conflict", "Choose a different project name.");
}

function linked(project: ProjectRow) {
  if (!project.githubRepo || !project.githubBranch || !project.githubCommit) {
    throw new HttpError(412, "github_not_linked", "This project isn't linked to a GitHub repository yet.");
  }
  return { repo: project.githubRepo, branch: project.githubBranch, commit: project.githubCommit, snapshot: project.githubSnapshot ?? {} };
}

export const githubRoutes = new Hono<AppEnv>()
  .use("*", requireUser)
  .use("*", rateLimit({ name: "github", windowMs: 60_000, max: 30 }))

  .get("/status", async (c) => {
    const connection = await githubConnection(c.get("user")!.id);
    let login: string | null = null;
    if (connection) login = await gh<{ login: string }>(connection.token, "/user").then((u) => u.login).catch(() => null);
    return c.json({ available: features.github, connected: Boolean(connection && login), login, canWrite: connection?.canWrite ?? false });
  })

  .get("/repos", async (c) => {
    const { token } = await requireGitHub(c.get("user")!.id);
    const rows = await gh<{ full_name: string; private: boolean; default_branch: string; updated_at: string; description: string | null }[]>(
      token,
      "/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member",
    );
    const repos: GitHubRepo[] = rows.map((r) => ({ fullName: r.full_name, private: r.private, defaultBranch: r.default_branch, updatedAt: r.updated_at, description: r.description }));
    return c.json({ repos });
  })

  /** Creates a project from a repository's text files. */
  .post("/import", async (c) => {
    const user = c.get("user")!;
    const input = await parseBody(c, ImportInput);
    const { token } = await requireGitHub(user.id);
    const meta = await gh<{ name: string; default_branch: string }>(token, `/repos/${input.repo}`);
    const branch = input.branch ?? meta.default_branch;
    const commit = await headCommit(token, input.repo, branch);
    const { files: imported, skipped } = await downloadTree(token, input.repo, commit);
    const name = input.name ?? (await uniqueProjectName(user.id, meta.name));

    const project = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(projects)
        .values({ ownerId: user.id, name, template: "blank", githubRepo: input.repo, githubBranch: branch, githubCommit: commit, githubSnapshot: snapshotOf(imported) })
        .returning();
      const rows = Object.entries(imported).map(([path, content]) => ({ projectId: created.id, path, content, size: Buffer.byteLength(content) }));
      for (let i = 0; i < rows.length; i += 500) await tx.insert(files).values(rows.slice(i, i + 500));
      return created;
    });
    return c.json({ project: { id: project.id, name: project.name }, imported: Object.keys(imported).length, skipped }, 201);
  })

  /** Source control state for the panel. */
  .get("/projects/:id", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    const current = await projectFiles(project.id);
    const state: SourceControlState = project.githubRepo
      ? { linked: true, repo: project.githubRepo, branch: project.githubBranch!, commit: project.githubCommit!, changes: diff(current, project.githubSnapshot ?? {}) }
      : { linked: false, repo: null, branch: null, commit: null, changes: [] };
    return c.json(state);
  })

  /** Publishes the project to a new repository and links them. */
  .post("/projects/:id/publish", async (c) => {
    const user = c.get("user")!;
    const project = await ownedProject(c.req.param("id"), user.id);
    if (project.githubRepo) throw new HttpError(409, "conflict", `This project is already linked to ${project.githubRepo}.`);
    const input = await parseBody(c, PublishInput);
    const { token } = await requireGitHub(user.id, true);

    // auto_init gives the repository a first commit, which the Git data API needs to build on.
    const repo = await gh<{ full_name: string; default_branch: string }>(token, "/user/repos", {
      method: "POST",
      body: JSON.stringify({ name: input.name, private: input.private, auto_init: true, description: "Created with Umuhanga" }),
    });
    const parent = await headCommit(token, repo.full_name, repo.default_branch);
    const current = await projectFiles(project.id);
    const content = Object.fromEntries(Object.entries(current).filter(([p]) => !p.endsWith(".gitkeep")));
    const commit = Object.keys(content).length
      ? await commitChanges(token, repo.full_name, repo.default_branch, parent, `Import ${project.name} from Umuhanga`, content)
      : parent;

    await db
      .update(projects)
      .set({ githubRepo: repo.full_name, githubBranch: repo.default_branch, githubCommit: commit, githubSnapshot: snapshotOf(current) })
      .where(eq(projects.id, project.id));
    return c.json({ repo: repo.full_name, branch: repo.default_branch, commit }, 201);
  })

  /** Commits every change and pushes it to the linked branch. */
  .post("/projects/:id/push", async (c) => {
    const user = c.get("user")!;
    const project = await ownedProject(c.req.param("id"), user.id);
    const link = linked(project);
    const { message } = await parseBody(c, PushInput);
    const { token } = await requireGitHub(user.id, true);

    const head = await headCommit(token, link.repo, link.branch);
    if (head !== link.commit) throw new HttpError(409, "github_behind", "GitHub has commits you don't have yet. Pull first, then push.");
    const current = await projectFiles(project.id);
    const changes = diff(current, link.snapshot);
    if (!changes.length) throw new HttpError(400, "nothing_to_commit", "There are no changes to commit.");

    const payload = Object.fromEntries(changes.map((ch) => [ch.path, ch.status === "deleted" ? null : current[ch.path]]));
    const commit = await commitChanges(token, link.repo, link.branch, head, message, payload);
    await db.update(projects).set({ githubCommit: commit, githubSnapshot: snapshotOf(current) }).where(eq(projects.id, project.id));
    return c.json({ commit, pushed: changes.length });
  })

  /**
   * Brings in commits from GitHub. A file changed on both sides is a conflict:
   * nothing is applied unless `overwrite` says GitHub's version wins.
   */
  .post("/projects/:id/pull", async (c) => {
    const user = c.get("user")!;
    const project = await ownedProject(c.req.param("id"), user.id);
    const link = linked(project);
    const { overwrite } = await parseBody(c, PullInput);
    const { token } = await requireGitHub(user.id);

    const head = await headCommit(token, link.repo, link.branch);
    if (head === link.commit) return c.json({ upToDate: true, updated: [], deleted: [], conflicts: [] });

    const { files: remote } = await downloadTree(token, link.repo, head);
    const current = await projectFiles(project.id);
    const sha = (content: string | undefined) => (content === undefined ? undefined : gitBlobSha(content));

    const updates: Record<string, string> = {};
    const deletions: string[] = [];
    const conflicts: string[] = [];

    for (const [path, content] of Object.entries(remote)) {
      const remoteSha = gitBlobSha(content);
      if (remoteSha === link.snapshot[path]) continue; // unchanged on GitHub
      const localSha = sha(current[path]);
      if (localSha === remoteSha) continue; // both sides made the same change
      const localChanged = localSha !== link.snapshot[path];
      if (localChanged && !overwrite) conflicts.push(path);
      else updates[path] = content;
    }
    for (const path of Object.keys(link.snapshot)) {
      if (path in remote || !(path in current)) continue; // still on GitHub, or already gone here
      const localChanged = sha(current[path]) !== link.snapshot[path];
      if (localChanged && !overwrite) conflicts.push(path);
      else deletions.push(path);
    }
    if (conflicts.length) {
      return c.json({ upToDate: false, updated: [], deleted: [], conflicts: conflicts.sort() }, 409);
    }

    await db.transaction(async (tx) => {
      for (const [path, content] of Object.entries(updates)) {
        await tx
          .insert(files)
          .values({ projectId: project.id, path, content, size: Buffer.byteLength(content) })
          .onConflictDoUpdate({ target: [files.projectId, files.path], set: { content, size: Buffer.byteLength(content), updatedAt: new Date() } });
      }
      if (deletions.length) await tx.delete(files).where(and(eq(files.projectId, project.id), inArray(files.path, deletions)));
      // Keep local-only edits counted as changes: the new base is GitHub's tree.
      await tx.update(projects).set({ githubCommit: head, githubSnapshot: snapshotOf(remote), updatedAt: new Date() }).where(eq(projects.id, project.id));
    });
    for (const [path, content] of Object.entries(updates)) await writeThrough(project.id, path, content);
    for (const path of deletions) await writeThrough(project.id, path, null);
    return c.json({ upToDate: false, updated: Object.keys(updates).sort(), deleted: deletions.sort(), conflicts: [] });
  })

  /** Unlinks the repository. Nothing on GitHub changes. */
  .delete("/projects/:id", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    await db.update(projects).set({ githubRepo: null, githubBranch: null, githubCommit: null, githubSnapshot: null }).where(eq(projects.id, project.id));
    return c.body(null, 204);
  });
