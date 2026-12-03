"use client";

import {
  ChevronDownIcon,
  ChevronRightIcon,
  FileCode2Icon,
  FilePlus2Icon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  FolderPlusIcon,
  GitBranchIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import { buildTree, isValidPath, type TreeNode } from "@/features/workbench/lib/files";
import { useWorkbench } from "@/features/workbench/store";
import { cn } from "@/lib/utils";
import { useProjects, type OpenProject as Project } from "@/stores/projects";

function PanelHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex h-9 shrink-0 items-center justify-between px-3">
      <span className="text-eyebrow text-[10px] text-subtle">{title}</span>
      <div className="flex items-center gap-0.5">{children}</div>
    </div>
  );
}

const iconButton =
  "flex size-6 items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-3 hover:text-foreground [&_svg]:size-3.5";

function FileIcon({ name }: { name: string }) {
  const code = /\.(tsx?|jsx?|mjs|py|css|html|json)$/.test(name);
  return code ? <FileCode2Icon className="size-3.5 shrink-0 text-accent-text/80" /> : <FileTextIcon className="size-3.5 shrink-0 text-subtle" />;
}

function TreeRows({ nodes, depth, project }: { nodes: TreeNode[]; depth: number; project: Project }) {
  const { active, open, close, tabs } = useWorkbench();
  const deleteFile = useProjects((s) => s.deleteFile);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  return (
    <>
      {nodes.map((node) => {
        const isOpen = !collapsed[node.path];
        return (
          <li key={node.path} role="treeitem" aria-expanded={node.type === "folder" ? isOpen : undefined} aria-selected={active === node.path}>
            <div
              className={cn(
                "group flex h-[26px] cursor-pointer items-center gap-1.5 pr-1.5 font-mono text-[12px] text-muted hover:bg-surface-2",
                active === node.path && "bg-accent-soft text-foreground hover:bg-accent-soft",
              )}
              style={{ paddingLeft: 10 + depth * 12 }}
              onClick={() => (node.type === "folder" ? setCollapsed((c) => ({ ...c, [node.path]: isOpen })) : open(node.path))}
            >
              {node.type === "folder" ? (
                <>
                  {isOpen ? <ChevronDownIcon className="size-3 shrink-0" /> : <ChevronRightIcon className="size-3 shrink-0" />}
                  {isOpen ? <FolderOpenIcon className="size-3.5 shrink-0 text-subtle" /> : <FolderIcon className="size-3.5 shrink-0 text-subtle" />}
                </>
              ) : (
                <>
                  <span className="w-3 shrink-0" />
                  <FileIcon name={node.name} />
                </>
              )}
              <span className="truncate">{node.name}</span>
              <button
                type="button"
                aria-label={`Delete ${node.path}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!window.confirm(`Delete ${node.path}?`)) return;
                  tabs.filter((tab) => tab === node.path || tab.startsWith(node.path + "/")).forEach(close);
                  deleteFile(project.id, node.path);
                }}
                className={cn(iconButton, "ml-auto opacity-0 group-hover:opacity-100 focus-visible:opacity-100")}
              >
                <Trash2Icon />
              </button>
            </div>
            {node.type === "folder" && isOpen && (
              <ul role="group">
                <TreeRows nodes={node.children} depth={depth + 1} project={project} />
              </ul>
            )}
          </li>
        );
      })}
    </>
  );
}

export function ExplorerPanel({ project }: { project: Project }) {
  const writeFile = useProjects((s) => s.writeFile);
  const open = useWorkbench((s) => s.open);
  const [creating, setCreating] = useState<"file" | "folder" | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const files = project.files;
  const tree = useMemo(() => buildTree(Object.keys(files)), [files]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const path = draft.trim().replace(/^\/+|\/+$/g, "");
    if (!isValidPath(path)) return setError("Use letters, numbers, dots, dashes and slashes.");
    if (creating === "folder") {
      const keep = `${path}/.gitkeep`;
      if (project.files[keep] !== undefined) return setError("That folder already exists.");
      writeFile(project.id, keep, "");
    } else {
      if (project.files[path] !== undefined) return setError("That file already exists.");
      writeFile(project.id, path, "");
      open(path);
    }
    setCreating(null);
    setDraft("");
    setError("");
  };

  return (
    <div className="flex h-full flex-col">
      <PanelHeader title={project.name}>
        <button type="button" className={iconButton} aria-label="New file" title="New file" onClick={() => setCreating("file")}>
          <FilePlus2Icon />
        </button>
        <button type="button" className={iconButton} aria-label="New folder" title="New folder" onClick={() => setCreating("folder")}>
          <FolderPlusIcon />
        </button>
      </PanelHeader>
      {creating && (
        <form onSubmit={submit} className="px-2 pb-2">
          <input
            autoFocus
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError("");
            }}
            onBlur={() => !draft && setCreating(null)}
            onKeyDown={(e) => e.key === "Escape" && setCreating(null)}
            placeholder={creating === "file" ? "path/to/file.ts" : "path/to/folder"}
            aria-label={creating === "file" ? "New file path" : "New folder path"}
            aria-invalid={Boolean(error)}
            className="h-7 w-full rounded-md border border-accent-line bg-surface-2 px-2 font-mono text-[12px] text-foreground outline-none placeholder:text-faint"
          />
          {error && <p className="mt-1 text-[11px] text-danger">{error}</p>}
        </form>
      )}
      <ul role="tree" aria-label="Files" className="min-h-0 flex-1 overflow-y-auto pb-4">
        <TreeRows nodes={tree} depth={0} project={project} />
      </ul>
    </div>
  );
}

export function SearchPanel({ project }: { project: Project }) {
  const open = useWorkbench((s) => s.open);
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return Object.entries(project.files)
      .map(([path, content]) => ({
        path,
        lines: content
          .split("\n")
          .map((text, i) => ({ text, line: i + 1 }))
          .filter((l) => l.text.toLowerCase().includes(q))
          .slice(0, 5),
      }))
      .filter((r) => r.lines.length || r.path.toLowerCase().includes(q));
  }, [project.files, query]);

  return (
    <div className="flex h-full flex-col">
      <PanelHeader title="Search" />
      <div className="relative px-2">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-3.5 -translate-y-1/2 text-subtle" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search in files"
          aria-label="Search in files"
          className="h-8 w-full rounded-md border border-border-strong bg-surface-2 pl-7 pr-2 text-[12.5px] text-foreground outline-none placeholder:text-faint focus:border-accent-line"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-1 py-2">
        {query.trim().length >= 2 && !results.length && <p className="px-3 py-2 text-[12px] text-subtle">No results.</p>}
        {results.map((r) => (
          <div key={r.path} className="mb-2">
            <button type="button" onClick={() => open(r.path)} className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-left font-mono text-[12px] text-foreground hover:bg-surface-2">
              <FileIcon name={r.path} /> <span className="truncate">{r.path}</span>
              <span className="ml-auto text-[10.5px] text-subtle">{r.lines.length}</span>
            </button>
            {r.lines.map((l) => (
              <button key={l.line} type="button" onClick={() => open(r.path)} className="flex w-full gap-2 truncate rounded px-2 py-0.5 pl-7 text-left font-mono text-[11.5px] text-muted hover:bg-surface-2">
                <span className="text-faint">{l.line}</span>
                <span className="truncate">{l.text.trim()}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GitPanel() {
  return (
    <div className="flex h-full flex-col">
      <PanelHeader title="Source control" />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="flex size-10 items-center justify-center rounded-xl bg-surface-2 text-subtle">
          <GitBranchIcon className="size-5" />
        </span>
        <p className="text-[13px] text-foreground">Git arrives with GitHub import</p>
        <p className="text-[12px] leading-relaxed text-subtle">Commit, branch and push from here once accounts and repositories are connected.</p>
      </div>
    </div>
  );
}
