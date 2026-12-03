/**
 * The web app's single doorway to the API. Requests go to /api/* on the same
 * origin (Next.js proxies them to the API server), so auth cookies stay
 * first-party. Every failure becomes an ApiError with a readable message.
 */
import type {
  ContactInput,
  GitHubRepo,
  GitHubStatus,
  ProjectDetail,
  ProjectSummary,
  PullResult,
  ReleaseSignupInput,
  ServerConfig,
  SourceControlState,
  TemplateId,
} from "@umuhanga/shared";

export type SessionUser = { id: string; name: string; email: string; emailVerified?: boolean; image?: string | null };

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public issues?: { path: string; message: string }[],
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      credentials: "include",
      ...init,
      headers: { ...(init.body ? { "content-type": "application/json" } : {}), ...init.headers },
    });
  } catch {
    throw new ApiError(0, "network", "Can't reach Umuhanga right now. Check your connection and try again.");
  }
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    // Our API returns { error: {...} }; Better Auth returns { code, message }.
    const err = body?.error ?? body ?? {};
    throw new ApiError(response.status, err.code ?? "error", err.message ?? "Something went wrong. Please try again.", err.issues);
  }
  return body as T;
}

const json = (data: unknown) => JSON.stringify(data);

/* ---------- Accounts (Better Auth) ---------- */

export async function getSession(): Promise<SessionUser | null> {
  const data = await request<{ user: SessionUser } | null>("/api/auth/get-session");
  return data?.user ?? null;
}

export async function signIn(input: { email: string; password: string }): Promise<SessionUser> {
  const data = await request<{ user: SessionUser }>("/api/auth/sign-in/email", { method: "POST", body: json(input) });
  return data.user;
}

export async function signUp(input: { name: string; email: string; password: string }): Promise<SessionUser> {
  const data = await request<{ user: SessionUser }>("/api/auth/sign-up/email", { method: "POST", body: json(input) });
  return data.user;
}

export async function signOut(): Promise<void> {
  await request("/api/auth/sign-out", { method: "POST", body: json({}) });
}

export async function requestPasswordReset(input: { email: string }): Promise<void> {
  await request("/api/auth/request-password-reset", {
    method: "POST",
    body: json({ email: input.email, redirectTo: `${window.location.origin}/reset-password` }),
  });
}

export async function resetPassword(input: { token: string; newPassword: string }): Promise<void> {
  await request("/api/auth/reset-password", { method: "POST", body: json(input) });
}

export async function updateName(name: string): Promise<void> {
  await request("/api/auth/update-user", { method: "POST", body: json({ name }) });
}

export type SocialProvider = "google" | "github";

/** Starts an OAuth sign-in. The browser leaves for the provider and comes back to `next`. */
export async function signInWithProvider(provider: SocialProvider, next = "/dashboard") {
  const origin = window.location.origin;
  const data = await request<{ url?: string }>("/api/auth/sign-in/social", {
    method: "POST",
    body: json({ provider, callbackURL: origin + next, newUserCallbackURL: `${origin}/dashboard?welcome=1`, errorCallbackURL: `${origin}/sign-in` }),
  });
  if (!data?.url) throw new ApiError(502, "no_redirect", "The sign-in provider didn't respond. Please try again.");
  window.location.href = data.url;
}

/** Links a provider to the signed-in account, optionally asking for more access (GitHub repositories). */
export async function linkProvider(provider: SocialProvider, next: string, scopes?: string[]) {
  const origin = window.location.origin;
  // Failures come back as `?error=` on this URL, so it carries no query or hash of its own.
  const errorPath = new URL(next, origin).pathname;
  const data = await request<{ url?: string }>("/api/auth/link-social", {
    method: "POST",
    body: json({ provider, callbackURL: origin + next, errorCallbackURL: origin + errorPath, ...(scopes ? { scopes } : {}) }),
  });
  if (data.url) window.location.href = data.url;
}

export type LinkedAccount = { id: string; providerId: string; accountId: string; createdAt: string };
export type ActiveSession = { id: string; token: string; userAgent?: string | null; ipAddress?: string | null; createdAt: string; expiresAt: string };

export const accountApi = {
  linkedAccounts: () => request<LinkedAccount[]>("/api/auth/list-accounts"),
  unlink: (providerId: string) => request("/api/auth/unlink-account", { method: "POST", body: json({ providerId }) }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request("/api/auth/change-password", { method: "POST", body: json({ currentPassword, newPassword, revokeOtherSessions: true }) }),
  /** For accounts created with Google or GitHub that have no password yet: sends a link to set one. */
  sendSetPasswordLink: (email: string) => requestPasswordReset({ email }),
  sessions: () => request<ActiveSession[]>("/api/auth/list-sessions"),
  revokeOtherSessions: () => request("/api/auth/revoke-other-sessions", { method: "POST", body: json({}) }),
  sendVerificationEmail: (email: string) =>
    request("/api/auth/send-verification-email", { method: "POST", body: json({ email, callbackURL: `${window.location.origin}/settings?verified=1` }) }),
  deleteAccount: (password?: string) =>
    request("/api/auth/delete-user", { method: "POST", body: json({ ...(password ? { password } : {}), callbackURL: "/" }) }),
  keys: () => request<{ anthropic: { set: boolean; hint: string | null }; serverKey: boolean }>("/api/v1/account/keys"),
  saveAnthropicKey: (key: string) => request<{ set: boolean; hint: string }>("/api/v1/account/keys/anthropic", { method: "PUT", body: json({ key }) }),
  removeAnthropicKey: () => request("/api/v1/account/keys/anthropic", { method: "DELETE" }),
};

/* ---------- Server features ---------- */

export const getConfig = () => request<ServerConfig>("/api/v1/config");

/* ---------- Projects and files ---------- */

export const projectsApi = {
  list: () => request<{ projects: ProjectSummary[] }>("/api/v1/projects").then((r) => r.projects),
  create: (name: string, template: TemplateId) =>
    request<{ project: ProjectSummary }>("/api/v1/projects", { method: "POST", body: json({ name, template }) }).then((r) => r.project),
  get: (id: string) => request<{ project: ProjectDetail }>(`/api/v1/projects/${id}`).then((r) => r.project),
  rename: (id: string, name: string) => request(`/api/v1/projects/${id}`, { method: "PATCH", body: json({ name }) }),
  remove: (id: string) => request(`/api/v1/projects/${id}`, { method: "DELETE" }),
  writeFile: (id: string, path: string, content: string) =>
    request(`/api/v1/projects/${id}/files`, { method: "PUT", body: json({ path, content }) }),
  deleteFile: (id: string, path: string) =>
    request(`/api/v1/projects/${id}/files?path=${encodeURIComponent(path)}`, { method: "DELETE" }),
};

/* ---------- Runtime: terminal and preview ---------- */

export const runtimeApi = {
  terminalUrl: (projectId: string) => request<{ url: string }>(`/api/v1/projects/${projectId}/runtime/terminal`, { method: "POST", body: json({}) }).then((r) => r.url),
  previewUrl: (projectId: string, port: number) =>
    request<{ url: string; origin: string }>(`/api/v1/projects/${projectId}/runtime/preview`, { method: "POST", body: json({ port }) }),
};

/* ---------- GitHub ---------- */

export const githubApi = {
  status: () => request<GitHubStatus>("/api/v1/github/status"),
  repos: () => request<{ repos: GitHubRepo[] }>("/api/v1/github/repos").then((r) => r.repos),
  import: (repo: string, branch?: string) =>
    request<{ project: { id: string; name: string }; imported: number; skipped: number }>("/api/v1/github/import", { method: "POST", body: json({ repo, ...(branch ? { branch } : {}) }) }),
  state: (projectId: string) => request<SourceControlState>(`/api/v1/github/projects/${projectId}`),
  publish: (projectId: string, name: string, isPrivate: boolean) =>
    request<{ repo: string; branch: string; commit: string }>(`/api/v1/github/projects/${projectId}/publish`, { method: "POST", body: json({ name, private: isPrivate }) }),
  push: (projectId: string, message: string) =>
    request<{ commit: string; pushed: number }>(`/api/v1/github/projects/${projectId}/push`, { method: "POST", body: json({ message }) }),
  /** A 409 carries the conflicting paths; it is returned, not thrown, so the panel can list them. */
  async pull(projectId: string, overwrite = false): Promise<PullResult> {
    const response = await fetch(`/api/v1/github/projects/${projectId}/pull`, {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: json({ overwrite }),
    });
    const body = await response.json().catch(() => null);
    if (response.ok || (response.status === 409 && body?.conflicts)) return body as PullResult;
    const err = body?.error ?? {};
    throw new ApiError(response.status, err.code ?? "error", err.message ?? "Couldn't pull from GitHub.");
  },
  unlink: (projectId: string) => request(`/api/v1/github/projects/${projectId}`, { method: "DELETE" }),
};

/* ---------- Forms ---------- */

export async function joinReleaseList(input: ReleaseSignupInput): Promise<void> {
  await request("/api/v1/forms/release-signup", { method: "POST", body: json(input) });
}

export async function sendContactMessage(input: ContactInput): Promise<void> {
  await request("/api/v1/forms/contact", { method: "POST", body: json(input) });
}

/* ---------- Agent ---------- */

export type Proposal = { path: string; before: string | null; after: string; summary: string };
export type AgentEvent =
  | { type: "text"; delta: string }
  | { type: "tool"; name: string; path: string }
  | { type: "proposal"; proposal: Proposal }
  | { type: "error"; message: string }
  | { type: "done"; status: string };

export type AgentHistoryMessage = {
  id: string;
  role: "user" | "assistant";
  parts: ({ type: "text"; text: string } | ({ type: "proposal" } & Proposal))[];
  status: string;
};

export const agentApi = {
  history: (projectId: string) =>
    request<{ messages: AgentHistoryMessage[] }>(`/api/v1/projects/${projectId}/agent`).then((r) => r.messages),

  clear: (projectId: string) => request(`/api/v1/projects/${projectId}/agent`, { method: "DELETE" }),

  /** Sends a message and calls `onEvent` for each server-sent event until the run ends. */
  async run(
    projectId: string,
    body: { message: string; activeFile?: string; mentions?: string[]; selection?: { path: string; startLine: number; endLine: number; text: string } },
    onEvent: (e: AgentEvent) => void, signal?: AbortSignal) {
    const response = await fetch(`/api/v1/projects/${projectId}/agent`, {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: json(body),
      signal,
    });
    if (!response.ok || !response.body) {
      const err = (await response.json().catch(() => null))?.error ?? {};
      throw new ApiError(response.status, err.code ?? "error", err.message ?? "The agent couldn't start.");
    }
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      let boundary: number;
      while ((boundary = buffer.indexOf("\n\n")) !== -1) {
        const chunk = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const event = /^event: (.+)$/m.exec(chunk)?.[1];
        const data = /^data: (.+)$/m.exec(chunk)?.[1];
        if (!event || !data) continue;
        const payload = JSON.parse(data);
        if (event === "proposal") onEvent({ type: "proposal", proposal: payload });
        else onEvent({ type: event, ...payload } as AgentEvent);
      }
    }
  },
};
