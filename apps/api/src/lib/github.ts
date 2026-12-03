import { gunzipSync } from "node:zlib";

import { and, eq } from "drizzle-orm";

import { account } from "@umuhanga/db";
import { filePath, MAX_FILE_BYTES } from "@umuhanga/shared";

import { db } from "../db";
import { isIgnored } from "../runtime/workspace";
import { HttpError } from "./errors";
import { log } from "./logger";

const API = "https://api.github.com";
const MAX_IMPORT_FILES = 2000;
const MAX_TARBALL_BYTES = 300 * 1024 * 1024;

export type GitHubConnection = { token: string; scopes: string[]; canWrite: boolean };

/** The GitHub token stored when the person signed in with, or connected, GitHub. */
export async function githubConnection(userId: string): Promise<GitHubConnection | null> {
  const [row] = await db
    .select({ token: account.accessToken, scope: account.scope })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "github")))
    .limit(1);
  if (!row?.token) return null;
  const scopes = (row.scope ?? "").split(/[,\s]+/).filter(Boolean);
  return { token: row.token, scopes, canWrite: scopes.includes("repo") || scopes.includes("public_repo") };
}

export async function requireGitHub(userId: string, write = false) {
  const connection = await githubConnection(userId);
  if (!connection) throw new HttpError(412, "github_not_connected", "Connect your GitHub account first.");
  if (write && !connection.canWrite) throw new HttpError(412, "github_scope_missing", "Allow Umuhanga to write to your repositories to continue.");
  return connection;
}

export async function gh<T>(token: string, path: string, init: RequestInit & { raw?: boolean } = {}): Promise<T> {
  const response = await fetch(path.startsWith("http") ? path : `${API}${path}`, {
    ...init,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "x-github-api-version": "2022-11-28",
      "user-agent": "Umuhanga",
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...init.headers,
    },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    log.warn("github request failed", { path, status: response.status, message: body?.message });
    if (response.status === 401) throw new HttpError(412, "github_not_connected", "Your GitHub connection has expired. Connect GitHub again.");
    if (response.status === 404) throw new HttpError(404, "github_not_found", "That repository or branch wasn't found, or you don't have access to it.");
    if (response.status === 403 || response.status === 429) throw new HttpError(429, "github_limited", "GitHub refused the request. Try again in a few minutes.");
    if (response.status === 409 || response.status === 422) throw new HttpError(409, "github_conflict", body?.message ?? "GitHub couldn't apply that change.");
    throw new HttpError(502, "github_error", "GitHub didn't respond as expected. Please try again.");
  }
  if (response.status === 204) return undefined as T;
  return (init.raw ? response.arrayBuffer() : response.json()) as Promise<T>;
}

/** "owner/name", as GitHub allows them. */
export const repoPattern = /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/;

/* ---------- Tarballs ---------- */

/**
 * Reads a gzipped tarball as GitHub serves it (ustar with pax headers) and
 * returns the text files Umuhanga can open, plus a count of what was skipped.
 */
export function readTarball(gz: ArrayBuffer) {
  const tar = gunzipSync(Buffer.from(gz), { maxOutputLength: MAX_TARBALL_BYTES });
  const files: Record<string, string> = {};
  let skipped = 0;
  let offset = 0;
  let paxPath: string | null = null;

  const str = (start: number, length: number) => {
    const slice = tar.subarray(start, start + length);
    const end = slice.indexOf(0);
    return slice.subarray(0, end === -1 ? length : end).toString("utf8");
  };

  while (offset + 512 <= tar.length) {
    const header = offset;
    if (tar[header] === 0) break; // two empty blocks end the archive
    const size = parseInt(str(header + 124, 12).trim() || "0", 8);
    const type = String.fromCharCode(tar[header + 156] || 48);
    const prefix = str(header + 345, 155);
    const name = paxPath ?? (prefix ? `${prefix}/${str(header, 100)}` : str(header, 100));
    const dataStart = header + 512;
    const data = tar.subarray(dataStart, dataStart + size);
    offset = dataStart + Math.ceil(size / 512) * 512;

    if (type === "x") {
      // Per-file pax header: "<len> path=<value>\n" records.
      const match = /\d+ path=([^\n]*)\n/.exec(data.toString("utf8"));
      paxPath = match ? match[1] : null;
      continue;
    }
    paxPath = null;
    if (type === "g" || (type !== "0" && type !== "\0")) continue;

    // GitHub puts everything under "<owner>-<repo>-<sha>/".
    const rel = name.split("/").slice(1).join("/");
    if (!rel || isIgnored(rel) || !filePath.safeParse(rel).success) {
      skipped++;
      continue;
    }
    if (size > MAX_FILE_BYTES || data.includes(0) || Object.keys(files).length >= MAX_IMPORT_FILES) {
      skipped++;
      continue;
    }
    files[rel] = data.toString("utf8");
  }
  return { files, skipped };
}

export async function downloadTree(token: string, repo: string, ref: string) {
  const gz = await gh<ArrayBuffer>(token, `/repos/${repo}/tarball/${encodeURIComponent(ref)}`, { raw: true });
  if (gz.byteLength > MAX_TARBALL_BYTES) throw new HttpError(413, "repo_too_large", "That repository is too large to open.");
  return readTarball(gz);
}

/* ---------- Commits ---------- */

export async function headCommit(token: string, repo: string, branch: string) {
  const ref = await gh<{ object: { sha: string } }>(token, `/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`);
  return ref.object.sha;
}

/** Commits changes on top of `parent` and moves the branch to the new commit. */
export async function commitChanges(
  token: string,
  repo: string,
  branch: string,
  parent: string,
  message: string,
  changes: Record<string, string | null>,
) {
  const parentCommit = await gh<{ tree: { sha: string } }>(token, `/repos/${repo}/git/commits/${parent}`);
  const tree = await gh<{ sha: string }>(token, `/repos/${repo}/git/trees`, {
    method: "POST",
    body: JSON.stringify({
      base_tree: parentCommit.tree.sha,
      tree: Object.entries(changes).map(([path, content]) =>
        content === null ? { path, mode: "100644", type: "blob", sha: null } : { path, mode: "100644", type: "blob", content },
      ),
    }),
  });
  const commit = await gh<{ sha: string }>(token, `/repos/${repo}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message, tree: tree.sha, parents: [parent] }),
  });
  await gh(token, `/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) });
  return commit.sha;
}
