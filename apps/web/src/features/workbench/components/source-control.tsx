"use client";

import type { GitHubStatus, SourceControlState } from "@umuhanga/shared";
import { ArrowDownToLineIcon, ExternalLinkIcon, GitBranchIcon, LoaderIcon, RefreshCwIcon, UploadIcon } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { useWorkbench } from "@/features/workbench/store";
import { ApiError, githubApi, linkProvider } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useProjects, type OpenProject as Project } from "@/stores/projects";

const statusMark = { added: { letter: "A", className: "text-success" }, modified: { letter: "M", className: "text-accent-text" }, deleted: { letter: "D", className: "text-danger" } };

const button =
  "flex h-8 items-center justify-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium transition-colors disabled:opacity-50 [&_svg]:size-3.5";

function Message({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
      <span className="flex size-10 items-center justify-center rounded-xl bg-surface-2 text-subtle">
        <GitBranchIcon className="size-5" />
      </span>
      <p className="text-[13px] text-foreground">{title}</p>
      <p className="text-[12px] leading-relaxed text-subtle">{body}</p>
      {children}
    </div>
  );
}

export function SourceControlPanel({ project }: { project: Project }) {
  const open = useWorkbench((s) => s.open);
  const reload = useProjects((s) => s.open);
  const [status, setStatus] = useState<GitHubStatus | null>(null);
  const [state, setState] = useState<SourceControlState | null>(null);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState<"push" | "pull" | "publish" | null>(null);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [repoName, setRepoName] = useState(project.name);
  const [isPrivate, setIsPrivate] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [s, st] = await Promise.all([githubApi.status(), githubApi.state(project.id)]);
      setStatus(s);
      setState(st);
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : "Couldn't load source control.");
    }
  }, [project.id]);

  // Recount changes shortly after files change.
  useEffect(() => {
    const timer = setTimeout(() => void refresh(), 900);
    return () => clearTimeout(timer);
  }, [refresh, project.files]);

  const connect = (scopes?: string[]) => void linkProvider("github", `/projects/${project.id}`, scopes).catch(() => setNotice({ kind: "error", text: "Couldn't reach GitHub." }));

  const run = async (kind: "push" | "pull" | "publish", action: () => Promise<string | null>) => {
    setBusy(kind);
    setNotice(null);
    try {
      const text = await action();
      if (text) setNotice({ kind: "ok", text });
      await refresh();
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof ApiError ? error.message : "Something went wrong. Please try again." });
    } finally {
      setBusy(null);
    }
  };

  const push = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    void run("push", async () => {
      const result = await githubApi.push(project.id, message);
      setMessage("");
      return `Pushed ${result.pushed} ${result.pushed === 1 ? "change" : "changes"}.`;
    });
  };

  const pull = (overwrite = false) =>
    void run("pull", async () => {
      const result = await githubApi.pull(project.id, overwrite);
      if (result.conflicts.length) {
        setConflicts(result.conflicts);
        return null;
      }
      setConflicts([]);
      if (result.upToDate) return "Already up to date.";
      await reload(project.id);
      const n = result.updated.length + result.deleted.length;
      return `Pulled ${n} ${n === 1 ? "file" : "files"} from GitHub.`;
    });

  const publish = (event: FormEvent) => {
    event.preventDefault();
    void run("publish", async () => {
      const result = await githubApi.publish(project.id, repoName.trim(), isPrivate);
      return `Published to ${result.repo}.`;
    });
  };

  let body: React.ReactNode;
  if (loadError) {
    body = (
      <Message title="Source control is unavailable" body={loadError}>
        <button type="button" onClick={() => void refresh()} className={cn(button, "border border-border-strong text-muted hover:text-foreground")}>
          <RefreshCwIcon /> Try again
        </button>
      </Message>
    );
  } else if (!status || !state) {
    body = <div className="flex justify-center py-10"><LoaderIcon className="size-4 animate-spin text-subtle" /></div>;
  } else if (!status.available && !state.linked) {
    body = <Message title="GitHub isn't set up on this server" body="An administrator needs to add a GitHub OAuth app (GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET)." />;
  } else if (!status.connected) {
    body = (
      <Message title="Connect GitHub" body="Publish this project to a repository, then commit, push and pull from here.">
        <button type="button" onClick={() => connect(["repo"])} className={cn(button, "bg-accent text-accent-foreground")}>Connect GitHub</button>
      </Message>
    );
  } else if (!state.linked) {
    body = status.canWrite ? (
      <form onSubmit={publish} className="flex flex-col gap-3 px-3 py-2">
        <p className="text-[12.5px] leading-relaxed text-muted">Publish this project to a new repository on your GitHub account ({status.login}).</p>
        <label className="flex flex-col gap-1 text-[12px] text-subtle">
          Repository name
          <input value={repoName} onChange={(e) => setRepoName(e.target.value)} className="h-8 rounded-md border border-border-strong bg-surface-2 px-2 font-mono text-[12px] text-foreground outline-none focus:border-accent-line" />
        </label>
        <label className="flex items-center gap-2 text-[12.5px] text-muted">
          <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} className="accent-[var(--accent)]" />
          Private repository
        </label>
        <button type="submit" disabled={busy !== null || !repoName.trim()} className={cn(button, "bg-accent text-accent-foreground")}>
          {busy === "publish" ? <LoaderIcon className="animate-spin" /> : <UploadIcon />} Publish to GitHub
        </button>
      </form>
    ) : (
      <Message title="Allow repository access" body="Umuhanga can read your GitHub profile but not create or push to repositories yet.">
        <button type="button" onClick={() => connect(["repo"])} className={cn(button, "bg-accent text-accent-foreground")}>Allow access</button>
      </Message>
    );
  } else {
    const changes = state.changes;
    body = (
      <div className="flex flex-col gap-3 px-3 py-1">
        <a href={`https://github.com/${state.repo}/tree/${state.branch}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 truncate font-mono text-[12px] text-muted hover:text-foreground">
          <GitBranchIcon className="size-3.5 shrink-0" />
          <span className="truncate">{state.repo}</span>
          <span className="text-faint">·</span> {state.branch}
          <ExternalLinkIcon className="ml-auto size-3 shrink-0" />
        </a>

        <form onSubmit={push} className="flex flex-col gap-2">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) push(e);
            }}
            rows={3}
            placeholder="Commit message"
            aria-label="Commit message"
            className="resize-none rounded-lg border border-border-strong bg-surface-2 px-2.5 py-2 text-[12.5px] text-foreground outline-none placeholder:text-faint focus:border-accent-line"
          />
          <div className="flex gap-2">
            <button type="submit" disabled={busy !== null || !changes.length || !message.trim() || !status.canWrite} className={cn(button, "flex-1 bg-accent text-accent-foreground")}>
              {busy === "push" ? <LoaderIcon className="animate-spin" /> : <UploadIcon />} Commit and push
            </button>
            <button type="button" onClick={() => pull()} disabled={busy !== null} title="Pull from GitHub" className={cn(button, "border border-border-strong text-muted hover:text-foreground")}>
              {busy === "pull" ? <LoaderIcon className="animate-spin" /> : <ArrowDownToLineIcon />} Pull
            </button>
          </div>
          {!status.canWrite && (
            <button type="button" onClick={() => connect(["repo"])} className="text-left text-[12px] text-accent-text hover:underline">
              Allow repository access to push
            </button>
          )}
        </form>

        {notice && <p className={cn("text-[12px]", notice.kind === "ok" ? "text-success" : "text-danger")}>{notice.text}</p>}

        {conflicts.length > 0 && (
          <div className="rounded-lg border border-danger/30 bg-danger/10 p-2.5 text-[12px]">
            <p className="text-foreground">These files changed both here and on GitHub:</p>
            <ul className="mt-1.5 font-mono text-[11.5px] text-muted">
              {conflicts.map((c) => <li key={c} className="truncate">{c}</li>)}
            </ul>
            <p className="mt-2 text-subtle">Copy anything you want to keep, then take GitHub&apos;s version.</p>
            <button type="button" onClick={() => pull(true)} disabled={busy !== null} className="mt-2 text-accent-text hover:underline">
              Use GitHub&apos;s version
            </button>
          </div>
        )}

        <div>
          <p className="text-eyebrow mb-1 text-[10px] text-subtle">Changes {changes.length > 0 && `(${changes.length})`}</p>
          {changes.length === 0 ? (
            <p className="py-2 text-[12px] text-subtle">Nothing to commit. Everything matches the last sync.</p>
          ) : (
            <ul>
              {changes.map((change) => (
                <li key={change.path}>
                  <button
                    type="button"
                    disabled={change.status === "deleted"}
                    onClick={() => open(change.path)}
                    className="flex w-full items-center gap-2 rounded px-1.5 py-1 text-left font-mono text-[12px] text-muted hover:bg-surface-2 disabled:cursor-default disabled:hover:bg-transparent"
                  >
                    <span className={cn("truncate", change.status === "deleted" && "line-through opacity-70")}>{change.path}</span>
                    <span className={cn("ml-auto text-[11px] font-semibold", statusMark[change.status].className)}>{statusMark[change.status].letter}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm(`Unlink ${state.repo}? Nothing on GitHub changes.`)) void run("publish", async () => (await githubApi.unlink(project.id), "Unlinked."));
          }}
          className="self-start text-[11.5px] text-subtle hover:text-foreground"
        >
          Unlink repository
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 shrink-0 items-center justify-between px-3">
        <span className="text-eyebrow text-[10px] text-subtle">Source control</span>
        <button type="button" onClick={() => void refresh()} aria-label="Refresh" className="flex size-6 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground">
          <RefreshCwIcon className="size-3.5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-4">{body}</div>
    </div>
  );
}
