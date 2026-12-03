"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { GitHubRepo, GitHubStatus } from "@umuhanga/shared";
import { LoaderIcon, LockIcon, SearchIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { ApiError, githubApi, linkProvider } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import { cn } from "@/lib/utils";

export function ImportDialog({ children, defaultOpen = false }: { children: ReactNode; defaultOpen?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);
  const [status, setStatus] = useState<GitHubStatus | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[] | null>(null);
  const [query, setQuery] = useState("");
  const [manual, setManual] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    setRepos(null);
    try {
      const s = await githubApi.status();
      setStatus(s);
      if (s.connected) setRepos(await githubApi.repos());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't reach GitHub.");
    }
  };

  // Coming back from connecting GitHub reopens the dialog.
  useEffect(() => {
    if (defaultOpen) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (repos ?? []).filter((r) => !q || r.fullName.toLowerCase().includes(q)).slice(0, 50);
  }, [repos, query]);

  const importRepo = async (repo: string) => {
    setPending(repo);
    setError("");
    try {
      const result = await githubApi.import(repo);
      setOpen(false);
      router.push(`/projects/${result.project.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't import that repository.");
      setPending(null);
    }
  };

  const onManual = (event: FormEvent) => {
    event.preventDefault();
    const repo = manual.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/\/$/, "");
    if (!/^[\w-]+\/[\w.-]+$/.test(repo)) return setError("Enter a repository as owner/name.");
    void importRepo(repo);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) void load();
      }}
    >
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[85vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col rounded-3xl border border-border-strong bg-surface p-6 shadow-elevated">
          <div className="flex items-start justify-between">
            <div>
              <Dialog.Title className="text-xl font-medium tracking-tight text-foreground">Import from GitHub</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted">
                Text files are copied into a new project. Dependencies, build output and binary files stay on GitHub.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close"><XIcon /></Button>
            </Dialog.Close>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-[13px] text-danger">{error}</p>}

          {!status && !error ? (
            <div className="flex justify-center py-12"><LoaderIcon className="size-5 animate-spin text-subtle" /></div>
          ) : status && !status.available ? (
            <p className="mt-6 text-sm text-muted">GitHub isn&apos;t set up on this server yet.</p>
          ) : status && !status.connected ? (
            <div className="mt-6 flex flex-col items-start gap-3">
              <p className="text-sm text-muted">Connect your GitHub account to see your repositories.</p>
              <Button onClick={() => void linkProvider("github", "/dashboard?import=1", ["repo"])}>Connect GitHub</Button>
            </div>
          ) : status ? (
            <>
              <div className="relative mt-5">
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
                <Input placeholder="Search your repositories" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" aria-label="Search repositories" />
              </div>
              <ul className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-border">
                {repos === null ? (
                  <li className="flex justify-center py-8"><LoaderIcon className="size-4 animate-spin text-subtle" /></li>
                ) : visible.length === 0 ? (
                  <li className="px-4 py-6 text-center text-sm text-subtle">No repositories match.</li>
                ) : (
                  visible.map((repo) => (
                    <li key={repo.fullName} className="border-b border-border last:border-b-0">
                      <button
                        type="button"
                        disabled={pending !== null}
                        onClick={() => void importRepo(repo.fullName)}
                        className={cn("flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2 disabled:opacity-60")}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 truncate text-[13.5px] text-foreground">
                            {repo.private && <LockIcon className="size-3 shrink-0 text-subtle" />}
                            {repo.fullName}
                          </span>
                          {repo.description && <span className="mt-0.5 block truncate text-[12px] text-subtle">{repo.description}</span>}
                        </span>
                        <span className="shrink-0 text-[11.5px] text-subtle">
                          {pending === repo.fullName ? <LoaderIcon className="size-4 animate-spin" /> : timeAgo(Date.parse(repo.updatedAt))}
                        </span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
              <form onSubmit={onManual} className="mt-4 flex gap-2">
                <Input placeholder="owner/name or a github.com link" value={manual} onChange={(e) => setManual(e.target.value)} aria-label="Repository" />
                <Button type="submit" variant="secondary" disabled={pending !== null || !manual.trim()}>Import</Button>
              </form>
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
