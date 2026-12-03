/**
 * Contracts shared by the web app and the API.
 * Every request body is validated with these schemas on the server, and the
 * same schemas drive client-side validation, so the two can never drift.
 */
import { z } from "zod";

export const templateIds = ["blank", "nextjs", "python", "static"] as const;
export type TemplateId = (typeof templateIds)[number];

/** Project names are URL- and folder-safe slugs. */
export const projectName = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes.")
  .max(48);

/** Relative file paths without traversal: `src/app/page.tsx`. */
export const filePath = z
  .string()
  .max(512)
  .regex(/^[\w.-]+(\/[\w.-]+)*$/, "Use letters, numbers, dots, dashes and slashes.")
  .refine((p) => !p.split("/").some((s) => s === "." || s === ".."), "Path segments can't be . or ..");

export const MAX_FILE_BYTES = 1_000_000;

export const createProjectInput = z.object({
  name: projectName,
  template: z.enum(templateIds).default("blank"),
});

export const renameProjectInput = z.object({ name: projectName });

export const writeFileInput = z.object({
  path: filePath,
  content: z.string().max(MAX_FILE_BYTES, "Files are limited to 1 MB."),
});

export const contactInput = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  topic: z.enum(["general", "feedback", "team", "press", "security"]),
  message: z.string().trim().min(10).max(5000),
});

export const releaseSignupInput = z.object({
  email: z.email().max(254),
  platform: z.enum(["macOS", "Windows", "Linux"]),
});

export type CreateProjectInput = z.infer<typeof createProjectInput>;
export type WriteFileInput = z.infer<typeof writeFileInput>;
export type ContactInput = z.infer<typeof contactInput>;
export type ReleaseSignupInput = z.infer<typeof releaseSignupInput>;

/** Shapes returned by the API. */
export type ProjectSummary = {
  id: string;
  name: string;
  template: TemplateId;
  createdAt: string;
  updatedAt: string;
  fileCount: number;
};

export type ProjectDetail = ProjectSummary & { files: Record<string, string> };

/** Every error response has this body. */
export type ApiError = { error: { code: string; message: string; issues?: { path: string; message: string }[] } };

/* ---------- GitHub ---------- */

export type GitHubStatus = { available: boolean; connected: boolean; login: string | null; canWrite: boolean };

export type GitHubRepo = { fullName: string; private: boolean; defaultBranch: string; updatedAt: string; description: string | null };

export type FileChangeStatus = "added" | "modified" | "deleted";

export type SourceControlState =
  | { linked: true; repo: string; branch: string; commit: string; changes: { path: string; status: FileChangeStatus }[] }
  | { linked: false; repo: null; branch: null; commit: null; changes: { path: string; status: FileChangeStatus }[] };

export type PullResult = { upToDate: boolean; updated: string[]; deleted: string[]; conflicts: string[] };

/* ---------- Server features ---------- */

/** What this server has switched on; the web app hides what isn't available. */
export type ServerConfig = {
  providers: { google: boolean; github: boolean };
  email: boolean;
  agent: boolean;
  runtime: boolean;
};

export const anthropicKeyInput = z.object({
  key: z
    .string()
    .trim()
    .regex(/^sk-ant-[A-Za-z0-9_-]{20,}$/, "That doesn't look like an Anthropic API key."),
});
