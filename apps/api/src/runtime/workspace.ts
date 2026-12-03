/**
 * A workspace is a project's files on disk, so real processes can run against
 * them. The database stays the source of truth: the workspace is written from
 * it when opened, edits made in the editor are written through, and changes
 * made by commands (npm install, generators, formatters) are synced back.
 */
import { watch, type FSWatcher } from "node:fs";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

import { and, eq } from "drizzle-orm";

import { files, projects } from "@umuhanga/db";
import { filePath, MAX_FILE_BYTES } from "@umuhanga/shared";

import { db } from "../db";
import { env } from "../env";
import { log } from "../lib/logger";
import { projectFiles } from "../lib/projects";

/** Folders that hold dependencies and build output. They live on disk only and are never synced. */
const IGNORED = new Set([
  "node_modules", ".git", ".next", ".nuxt", ".svelte-kit", ".turbo", ".cache", ".parcel-cache", ".vite",
  "dist", "build", "out", "coverage", "target", "__pycache__", ".venv", "venv", ".pytest_cache", ".mypy_cache",
]);
const MAX_TRACKED_FILES = 2000;
const IDLE_MS = 10 * 60_000;

export type FileChanges = Record<string, string | null>;

export const isIgnored = (rel: string) => rel.split("/").some((part) => IGNORED.has(part)) || rel.endsWith(".DS_Store");
const isTrackable = (rel: string) => !isIgnored(rel) && filePath.safeParse(rel).success;

export const workspaceRoot = path.resolve(env.RUNTIME_DIR);
export const workspaceDir = (projectId: string) => path.join(workspaceRoot, projectId);

/** Resolves a project-relative path and refuses anything that escapes the workspace. */
function resolveInside(dir: string, rel: string) {
  const full = path.resolve(dir, rel);
  if (full !== dir && !full.startsWith(dir + path.sep)) throw new Error(`Path escapes workspace: ${rel}`);
  return full;
}

async function walk(dir: string, base = dir, out: string[] = []): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(base, full).split(path.sep).join("/");
    if (isIgnored(rel)) continue;
    if (entry.isDirectory()) await walk(full, base, out);
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}

/** Reads a file as text, or returns null for binaries and oversized files. */
async function readText(full: string): Promise<string | null> {
  const info = await stat(full).catch(() => null);
  if (!info?.isFile() || info.size > MAX_FILE_BYTES) return null;
  const buffer = await readFile(full);
  if (buffer.includes(0)) return null;
  return buffer.toString("utf8");
}

class Workspace {
  readonly dir: string;
  /** Last content we know both sides agree on, per path. */
  private known = new Map<string, string>();
  private watcher: FSWatcher | null = null;
  private pending = new Set<string>();
  private flushTimer: NodeJS.Timeout | null = null;
  private listeners = new Set<(changes: FileChanges) => void>();
  private users = 0;
  private idleTimer: NodeJS.Timeout | null = null;
  ready: Promise<void>;

  constructor(readonly projectId: string) {
    this.dir = workspaceDir(projectId);
    this.ready = this.materialize();
  }

  /** Writes the project from the database and removes tracked files the database no longer has. */
  private async materialize() {
    await mkdir(this.dir, { recursive: true });
    const fromDb = await projectFiles(this.projectId);
    for (const rel of await walk(this.dir)) {
      if (!(rel in fromDb) && isTrackable(rel)) await rm(resolveInside(this.dir, rel), { force: true });
    }
    for (const [rel, content] of Object.entries(fromDb)) {
      const full = resolveInside(this.dir, rel);
      await mkdir(path.dirname(full), { recursive: true });
      await writeFile(full, content);
      this.known.set(rel, content);
    }
    this.watcher = watch(this.dir, { recursive: true }, (_event, name) => {
      if (!name) return;
      const rel = name.toString().split(path.sep).join("/");
      if (isIgnored(rel)) return;
      this.pending.add(rel);
      this.flushTimer ??= setTimeout(() => void this.flush(), 200);
    });
    this.watcher.on("error", (error) => log.warn("workspace watcher error", { projectId: this.projectId, error: String(error) }));
  }

  /** Syncs files changed on disk back to the database and tells listeners. */
  private async flush() {
    this.flushTimer = null;
    const paths = [...this.pending];
    this.pending.clear();
    const changes: FileChanges = {};

    for (const rel of paths) {
      const full = resolveInside(this.dir, rel);
      const info = await stat(full).catch(() => null);
      if (info?.isDirectory()) {
        // A folder appeared (for example after `git clone` or `mv`): pick up its files.
        for (const child of await walk(full, this.dir)) await this.syncOne(child, changes);
      } else if (info?.isFile()) {
        await this.syncOne(rel, changes);
      } else {
        // Gone: a file, or a whole folder.
        for (const knownPath of [...this.known.keys()]) {
          if (knownPath === rel || knownPath.startsWith(rel + "/")) {
            this.known.delete(knownPath);
            changes[knownPath] = null;
          }
        }
      }
    }

    const entries = Object.entries(changes);
    if (!entries.length) return;
    try {
      for (const [rel, content] of entries) {
        if (content === null) await db.delete(files).where(and(eq(files.projectId, this.projectId), eq(files.path, rel)));
        else
          await db
            .insert(files)
            .values({ projectId: this.projectId, path: rel, content, size: Buffer.byteLength(content) })
            .onConflictDoUpdate({ target: [files.projectId, files.path], set: { content, size: Buffer.byteLength(content), updatedAt: new Date() } });
      }
      await db.update(projects).set({ updatedAt: new Date() }).where(eq(projects.id, this.projectId));
    } catch (error) {
      log.error("workspace sync failed", { projectId: this.projectId, error: String(error) });
    }
    for (const listener of this.listeners) listener(changes);
  }

  private async syncOne(rel: string, changes: FileChanges) {
    if (!isTrackable(rel)) return;
    if (!this.known.has(rel) && this.known.size >= MAX_TRACKED_FILES) return;
    const content = await readText(resolveInside(this.dir, rel));
    if (content === null || this.known.get(rel) === content) return;
    this.known.set(rel, content);
    changes[rel] = content;
  }

  /** An edit made in the app: write it to disk without echoing it back. */
  async write(rel: string, content: string | null) {
    await this.ready;
    const full = resolveInside(this.dir, rel);
    if (content === null) {
      for (const knownPath of [...this.known.keys()]) if (knownPath === rel || knownPath.startsWith(rel + "/")) this.known.delete(knownPath);
      await rm(full, { recursive: true, force: true });
    } else {
      this.known.set(rel, content);
      await mkdir(path.dirname(full), { recursive: true });
      await writeFile(full, content);
    }
  }

  subscribe(listener: (changes: FileChanges) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Keeps the workspace open while something uses it; closes it after a quiet period. */
  retain() {
    this.users++;
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = null;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.users--;
      if (this.users <= 0) this.scheduleClose();
    };
  }

  scheduleClose() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      if (this.users > 0) return;
      void closeWorkspace(this.projectId);
    }, IDLE_MS);
    this.idleTimer.unref();
  }

  close() {
    this.watcher?.close();
    if (this.flushTimer) clearTimeout(this.flushTimer);
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.listeners.clear();
  }
}

const open = new Map<string, Workspace>();
const onClose = new Set<(projectId: string) => void | Promise<void>>();

export async function getWorkspace(projectId: string) {
  let workspace = open.get(projectId);
  if (!workspace) {
    workspace = new Workspace(projectId);
    open.set(projectId, workspace);
    workspace.scheduleClose();
  }
  try {
    await workspace.ready;
  } catch (error) {
    open.delete(projectId);
    workspace.close();
    throw error;
  }
  return workspace;
}

/** Called by the file routes so the editor's saves reach running processes. No-op when the workspace is closed. */
export async function writeThrough(projectId: string, rel: string, content: string | null) {
  const workspace = open.get(projectId);
  if (!workspace) return;
  await workspace.write(rel, content).catch((error) => log.warn("write-through failed", { projectId, error: String(error) }));
}

export function onWorkspaceClose(handler: (projectId: string) => void | Promise<void>) {
  onClose.add(handler);
}

export async function closeWorkspace(projectId: string) {
  const workspace = open.get(projectId);
  if (!workspace) return;
  open.delete(projectId);
  workspace.close();
  for (const handler of onClose) await Promise.resolve(handler(projectId)).catch(() => undefined);
}

/** Removes a deleted project's files from disk. */
export async function destroyWorkspace(projectId: string) {
  await closeWorkspace(projectId);
  await rm(workspaceDir(projectId), { recursive: true, force: true });
}

export async function closeAllWorkspaces() {
  await Promise.all([...open.keys()].map(closeWorkspace));
}
