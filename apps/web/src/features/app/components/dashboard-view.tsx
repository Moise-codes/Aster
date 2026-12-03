"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import {
  FileCode2Icon,
  FolderGit2Icon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { CornerMarks } from "@/components/ui/frame";
import { Input } from "@/components/ui/field";
import { menuContent, menuItem } from "@/features/app/components/user-menu";
import { ImportDialog } from "@/features/app/components/import-dialog";
import { NewProjectDialog } from "@/features/app/components/new-project-dialog";
import { templates } from "@/features/projects/templates";
import { timeAgo } from "@/lib/time";
import { cn } from "@/lib/utils";
import { useProjects, type Project } from "@/stores/projects";
import { useSession } from "@/stores/session";

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

function ProjectCard({ project }: { project: Project }) {
  const { rename, remove } = useProjects();
  const [renaming, setRenaming] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState(project.name);
  const template = templates.find((t) => t.id === project.template);
  const fileCount = project.fileCount;

  return (
    <div className="group relative flex flex-col rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong">
      <Link href={`/projects/${project.id}`} className="absolute inset-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Open ${project.name}`} />
      <div className="relative h-28 overflow-hidden rounded-t-2xl border-b border-border bg-surface-2/60 p-4 font-mono text-[10.5px] leading-[18px] text-faint">
        {(template ? Object.keys(template.files) : []).slice(0, 5).map((f) => (
          <div key={f} className="truncate">
            <span className="text-subtle">›</span> {f}
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface to-transparent" />
      </div>
      <div className="flex items-start justify-between gap-2 p-4">
        <div className="min-w-0">
          {renaming ? (
            <form
              className="relative z-10"
              onSubmit={(e) => {
                e.preventDefault();
                const next = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
                if (next && next !== project.name) void rename(project.id, next).catch(() => setName(project.name));
                setRenaming(false);
              }}
            >
              <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setRenaming(false)} className="h-8 text-[13px]" aria-label="Project name" />
            </form>
          ) : (
            <h3 className="truncate text-[14.5px] font-medium text-foreground">{project.name}</h3>
          )}
          <p className="mt-1 flex items-center gap-1.5 text-[12px] text-subtle">
            <span>{template?.name}</span>·<span>{fileCount} files</span>·<span>{timeAgo(project.updatedAt)}</span>
          </p>
        </div>
        <Dropdown.Root>
          <Dropdown.Trigger className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-lg text-subtle opacity-70 transition hover:bg-surface-3 hover:text-foreground group-hover:opacity-100" aria-label={`Actions for ${project.name}`}>
            <MoreHorizontalIcon className="size-4" />
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content align="end" sideOffset={6} className={menuContent}>
              <Dropdown.Item className={menuItem} onSelect={() => setRenaming(true)}>
                <PencilIcon /> Rename
              </Dropdown.Item>
              <Dropdown.Item className={cn(menuItem, "data-[highlighted]:text-danger")} onSelect={() => setConfirming(true)}>
                <Trash2Icon /> Delete
              </Dropdown.Item>
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
      </div>

      <Dialog.Root open={confirming} onOpenChange={setConfirming}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border-strong bg-surface p-6 shadow-elevated">
            <Dialog.Title className="text-lg font-medium text-foreground">Delete {project.name}?</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-muted">
              This permanently deletes the project and its {fileCount} files. Anything pushed to GitHub stays there.
            </Dialog.Description>
            <div className="mt-6 flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="ghost">Cancel</Button>
              </Dialog.Close>
              <Button className="bg-danger text-white shadow-none hover:bg-danger/90" onClick={() => void remove(project.id)}>
                Delete project
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export function DashboardView() {
  const user = useSession((s) => s.user);
  const projects = useProjects((s) => s.projects);
  const status = useProjects((s) => s.status);
  const load = useProjects((s) => s.load);

  useEffect(() => {
    void load();
  }, [load]);
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"recent" | "name">("recent");
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.updatedAt - a.updatedAt));
  }, [projects, query, sort]);

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8 sm:py-12">
      {params.get("welcome") && !welcomeDismissed && (
        <div className="mb-8 flex items-start gap-3 rounded-2xl border border-accent-line bg-accent-soft p-4">
          <LogoMark className="mt-0.5 size-5 shrink-0" />
          <div className="text-sm leading-relaxed text-muted">
            <p className="font-medium text-foreground">Welcome to Umuhanga{user ? `, ${user.name.split(" ")[0]}` : ""}.</p>
            Create a project or import one from GitHub to open the workbench. Press <kbd className="font-mono text-foreground">Ctrl/⌘ K</kbd> inside a project for the command palette.
          </div>
          <button onClick={() => setWelcomeDismissed(true)} aria-label="Dismiss" className="ml-auto text-subtle hover:text-foreground">
            <XIcon className="size-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-subtle">{greeting()}{user ? `, ${user.name.split(" ")[0]}` : ""}</p>
          <h1 className="text-title mt-1 text-[2rem] text-foreground">
            Your <em className="text-accent-text">projects</em>
          </h1>
        </div>
        <div className="flex gap-2">
          <ImportDialog defaultOpen={params.get("import") === "1"}>
            <Button variant="secondary">
              <FolderGit2Icon /> Import from GitHub
            </Button>
          </ImportDialog>
          <NewProjectDialog>
            <Button>
              <PlusIcon /> New project
            </Button>
          </NewProjectDialog>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <Input placeholder="Search projects" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" aria-label="Search projects" />
        </div>
        <div role="radiogroup" aria-label="Sort" className="flex rounded-xl border border-border bg-surface p-1">
          {(["recent", "name"] as const).map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={sort === s}
              onClick={() => setSort(s)}
              className={cn("rounded-lg px-3 py-1.5 text-[13px] capitalize transition-colors", sort === s ? "bg-surface-3 text-foreground" : "text-muted hover:text-foreground")}
            >
              {s === "recent" ? "Recent" : "Name"}
            </button>
          ))}
        </div>
      </div>

      {status === "loading" && !projects.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[196px] animate-pulse rounded-2xl border border-border bg-surface" />
          ))}
        </div>
      ) : status === "error" ? (
        <div className="mt-6 rounded-2xl border border-danger/30 bg-danger/10 p-6 text-sm text-foreground">
          We couldn&apos;t load your projects.{" "}
          <button onClick={() => void load()} className="underline underline-offset-4">Try again</button>
        </div>
      ) : visible.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="frame-corners mt-6 flex flex-col items-center gap-4 border border-dashed border-border-strong bg-[radial-gradient(ellipse_at_top,var(--accent-soft),transparent_60%)] px-6 py-20 text-center">
          <CornerMarks />
          <span className="flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-2 text-subtle">
            <FileCode2Icon className="size-6" />
          </span>
          <div>
            <h2 className="text-title text-2xl text-foreground">
              {query ? "No projects match" : <>Start something <em className="text-accent-text">new.</em></>}
            </h2>
            <p className="mt-1 text-sm text-muted">{query ? `Nothing called “${query}”.` : "Create your first project to open the workbench."}</p>
          </div>
          {!query && (
            <NewProjectDialog>
              <Button>
                <PlusIcon /> New project
              </Button>
            </NewProjectDialog>
          )}
        </div>
      )}
    </div>
  );
}
