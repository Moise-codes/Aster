"use client";

import {
  CheckIcon,
  FileCode2Icon,
  FilesIcon,
  GitBranchIcon,
  PanelBottomIcon,
  PanelLeftIcon,
  PanelRightIcon,
  SearchIcon,
  Settings2Icon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";

import { LogoMark } from "@/components/brand/logo";
import { Kbd } from "@/components/ui/badge";
import { UserMenu } from "@/features/app/components/user-menu";
import { AgentPanel } from "@/features/workbench/components/agent-panel";
import { CodeEditor } from "@/features/workbench/components/code-editor";
import { CommandPalette, mod } from "@/features/workbench/components/command-palette";
import { ExplorerPanel, SearchPanel } from "@/features/workbench/components/side-panels";
import { SourceControlPanel } from "@/features/workbench/components/source-control";
import { TerminalPanel } from "@/features/workbench/components/terminal-panel";
import { languageOf } from "@/features/workbench/lib/files";
import { useWorkbench, type SideView } from "@/features/workbench/store";
import { editorThemes } from "@/lib/editor-themes";
import { cn } from "@/lib/utils";
import { usePreferences } from "@/stores/preferences";
import { useProjects, type OpenProject as Project } from "@/stores/projects";

function Handle({ vertical = false }: { vertical?: boolean }) {
  return (
    <Separator
      className={cn(
        "relative shrink-0 bg-border transition-colors outline-none hover:bg-accent-line focus-visible:bg-accent data-[separator=active]:bg-accent",
        vertical ? "h-px" : "w-px",
      )}
    />
  );
}

function IconButton({ label, active, onClick, children }: { label: string; active?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
      className={cn(
        "flex size-8 items-center justify-center rounded-lg transition-colors [&_svg]:size-4",
        active ? "text-foreground" : "text-subtle hover:bg-surface-3 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

const views: { id: SideView; label: string; icon: typeof FilesIcon; keys: string }[] = [
  { id: "explorer", label: "Explorer", icon: FilesIcon, keys: "⇧E" },
  { id: "search", label: "Search", icon: SearchIcon, keys: "⇧F" },
  { id: "git", label: "Source control", icon: GitBranchIcon, keys: "⇧G" },
];

function EmptyEditor() {
  const shortcuts = [
    ["Go to file", `${mod} P`],
    ["Command palette", `${mod} K`],
    ["Toggle sidebar", `${mod} B`],
    ["Toggle terminal", `${mod} J`],
    ["Toggle agent", `${mod} I`],
    ["Send selection to agent", `${mod} L`],
  ];
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-surface p-6">
      <LogoMark className="size-14 opacity-80" />
      <dl className="grid grid-cols-[auto_auto] gap-x-8 gap-y-2.5 text-[13px]">
        {shortcuts.map(([label, keys]) => (
          <div key={label} className="contents">
            <dt className="text-subtle">{label}</dt>
            <dd className="flex justify-end gap-1">
              {keys.split(" ").map((k) => (
                <Kbd key={k}>{k}</Kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Workbench({ project }: { project: Project }) {
  const wb = useWorkbench();
  const prefs = usePreferences();
  const writeFile = useProjects((s) => s.writeFile);
  const saveState = useProjects((s) => s.saveState);
  const [savedFlash, setSavedFlash] = useState(false);
  const theme = editorThemes[prefs.editorTheme] ?? editorThemes.dark;

  // Fresh layout per project; open the README (or the first file) to start.
  useEffect(() => {
    wb.reset(prefs.agentDocked);
    const files = Object.keys(project.files).filter((f) => !f.endsWith(".gitkeep"));
    const first = files.find((f) => /readme\.md$/i.test(f)) ?? files[0];
    if (first) wb.open(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  // Workbench shortcuts. Browser-reserved combos (Ctrl+W, Ctrl+T, Ctrl+L) are avoided on purpose.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const m = e.metaKey || e.ctrlKey;
      if (!m) return;
      const key = e.key.toLowerCase();
      const actions: Record<string, () => void> = {
        p: () => wb.setPalette(true, "files"),
        k: () => wb.setPalette(true, "commands"),
        b: () => wb.toggle("sidebarOpen"),
        j: () => wb.toggle("panelOpen"),
        i: () => wb.toggle("agentOpen"),
      };
      const shifted: Record<string, () => void> = {
        p: () => wb.setPalette(true, "commands"),
        e: () => wb.setSideView("explorer"),
        f: () => wb.setSideView("search"),
        g: () => wb.setSideView("git"),
      };
      const action = e.shiftKey ? shifted[key] : actions[key];
      if (action) {
        e.preventDefault();
        action();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [wb]);

  const activeContent = wb.active ? project.files[wb.active] : undefined;
  const right = prefs.sidebarSide === "right";

  const activityBar = (
    <nav aria-label="Views" className={cn("flex w-12 shrink-0 flex-col items-center gap-1 bg-surface-2/60 py-2", right ? "border-l border-border" : "border-r border-border")}>
      {views.map((v) => (
        <button
          key={v.id}
          type="button"
          aria-label={v.label}
          aria-pressed={wb.sidebarOpen && wb.sideView === v.id}
          title={`${v.label} (${mod} ${v.keys})`}
          onClick={() => wb.setSideView(v.id)}
          className={cn(
            "relative flex size-9 items-center justify-center rounded-lg transition-colors",
            wb.sidebarOpen && wb.sideView === v.id ? "text-foreground" : "text-subtle hover:text-foreground",
          )}
        >
          {wb.sidebarOpen && wb.sideView === v.id && <span className={cn("absolute inset-y-1.5 w-0.5 rounded-full bg-accent", right ? "-right-1.5" : "-left-1.5")} />}
          <v.icon className="size-[18px]" />
        </button>
      ))}
      <button
        type="button"
        aria-label="Agent"
        aria-pressed={wb.agentOpen}
        title={`Agent (${mod} I)`}
        onClick={() => wb.toggle("agentOpen")}
        className={cn("flex size-9 items-center justify-center rounded-lg transition-colors", wb.agentOpen ? "text-accent-text" : "text-subtle hover:text-foreground")}
      >
        <LogoMark className="size-[19px]" />
      </button>
      <Link href="/settings" aria-label="Settings" title="Settings" className="mt-auto flex size-9 items-center justify-center rounded-lg text-subtle transition-colors hover:text-foreground">
        <Settings2Icon className="size-[18px]" />
      </Link>
    </nav>
  );

  const sidebar = wb.sidebarOpen && (
    <>
      {right && <Handle />}
      <Panel id="sidebar" defaultSize="20%" minSize="12%" maxSize="40%" className="bg-surface-2/30">
        {wb.sideView === "explorer" && <ExplorerPanel project={project} />}
        {wb.sideView === "search" && <SearchPanel project={project} />}
        {wb.sideView === "git" && <SourceControlPanel project={project} />}
      </Panel>
      {!right && <Handle />}
    </>
  );

  const agent = wb.agentOpen && (
    <>
      {!right && <Handle />}
      <Panel id="agent" defaultSize="24%" minSize="16%" maxSize="45%">
        <AgentPanel project={project} />
      </Panel>
      {right && <Handle />}
    </>
  );

  return (
    <div
      className="flex h-dvh flex-col overflow-hidden bg-background text-foreground"
      style={theme.vars as unknown as CSSProperties}
      data-editor-theme={prefs.editorTheme}
    >
      {/* Title bar */}
      <header className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-surface-2/60 px-2">
        <Link href="/dashboard" aria-label="Back to projects" className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-surface-3">
          <LogoMark className="size-5" />
        </Link>
        <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-[13px] sm:flex">
          <Link href="/dashboard" className="text-subtle hover:text-foreground">Projects</Link>
          <span className="text-faint">/</span>
          <span className="text-foreground">{project.name}</span>
        </nav>
        <button
          type="button"
          onClick={() => wb.setPalette(true, "files")}
          className="mx-auto flex h-7 w-full max-w-sm items-center gap-2 rounded-lg border border-border bg-background/50 px-2.5 text-[12px] text-subtle transition-colors hover:border-border-strong hover:text-muted"
        >
          <SearchIcon className="size-3.5" />
          Search files and commands
          <span className="ml-auto flex gap-1">
            <Kbd className="h-[18px]">{mod}</Kbd>
            <Kbd className="h-[18px]">P</Kbd>
          </span>
        </button>
        <div className="flex items-center">
          <IconButton label={`Toggle sidebar (${mod} B)`} active={wb.sidebarOpen} onClick={() => wb.toggle("sidebarOpen")}>
            {right ? <PanelRightIcon /> : <PanelLeftIcon />}
          </IconButton>
          <IconButton label={`Toggle terminal (${mod} J)`} active={wb.panelOpen} onClick={() => wb.toggle("panelOpen")}>
            <PanelBottomIcon />
          </IconButton>
          <IconButton label={`Toggle agent (${mod} I)`} active={wb.agentOpen} onClick={() => wb.toggle("agentOpen")}>
            <LogoMark />
          </IconButton>
          <span className="mx-1 h-5 w-px bg-border" />
          <UserMenu compact />
        </div>
      </header>

      <div className={cn("flex min-h-0 flex-1", right && "flex-row-reverse")}>
        {activityBar}
        <Group orientation="horizontal" className="h-full min-w-0 flex-1">
          {right ? agent : sidebar}
          <Panel id="main" minSize="30%">
            <Group orientation="vertical" className="h-full">
              <Panel id="editor" minSize="25%">
                <div className="flex h-full flex-col">
                  {wb.tabs.length > 0 && (
                    <div role="tablist" aria-label="Open files" className="flex h-9 shrink-0 overflow-x-auto border-b border-border bg-surface-2/40 [scrollbar-width:none]">
                      {wb.tabs.map((tab) => {
                        const selected = tab === wb.active;
                        return (
                          <div
                            key={tab}
                            role="tab"
                            aria-selected={selected}
                            tabIndex={0}
                            onClick={() => wb.open(tab)}
                            onKeyDown={(e) => e.key === "Enter" && wb.open(tab)}
                            onAuxClick={(e) => e.button === 1 && wb.close(tab)}
                            className={cn(
                              "group flex shrink-0 cursor-pointer items-center gap-2 border-r border-border pl-3 pr-1.5 font-mono text-[12px] transition-colors",
                              selected ? "border-t-2 border-t-accent bg-surface text-foreground" : "border-t-2 border-t-transparent text-subtle hover:text-muted",
                            )}
                          >
                            <FileCode2Icon className={cn("size-3.5", selected ? "text-accent-text" : "text-faint")} />
                            {tab.split("/").pop()}
                            <button
                              type="button"
                              aria-label={`Close ${tab}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                wb.close(tab);
                              }}
                              className={cn("flex size-5 items-center justify-center rounded hover:bg-surface-3", selected ? "opacity-100" : "opacity-0 group-hover:opacity-100")}
                            >
                              <XIcon className="size-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {wb.active && activeContent !== undefined ? (
                    <>
                      <div className="flex h-7 shrink-0 items-center gap-1 bg-surface px-4 font-mono text-[11px] text-subtle">
                        {wb.active.split("/").map((part, i, all) => (
                          <span key={i} className={i === all.length - 1 ? "text-muted" : undefined}>
                            {part}
                            {i < all.length - 1 && <span className="mx-1 text-faint">›</span>}
                          </span>
                        ))}
                      </div>
                      <div className="min-h-0 flex-1">
                        <CodeEditor
                          key={wb.active}
                          path={wb.active}
                          value={activeContent}
                          options={{ fontSize: prefs.fontSize, tabSize: prefs.tabSize, wordWrap: prefs.wordWrap, lineNumbers: prefs.lineNumbers, vim: prefs.keymap === "vim" }}
                          onChange={(value) => writeFile(project.id, wb.active!, value)}
                          onCursor={wb.setCursor}
                          onAskAgent={(selection) => wb.askAgent({ path: wb.active!, ...selection })}
                          onSave={() => {
                            setSavedFlash(true);
                            window.setTimeout(() => setSavedFlash(false), 1400);
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <EmptyEditor />
                  )}
                </div>
              </Panel>
              {wb.panelOpen && (
                <>
                  <Handle vertical />
                  <Panel id="terminal" defaultSize="30%" minSize="12%" maxSize="70%">
                    <TerminalPanel project={project} />
                  </Panel>
                </>
              )}
            </Group>
          </Panel>
          {right ? sidebar : agent}
        </Group>
      </div>

      {/* Status bar */}
      <footer className="flex h-6 shrink-0 items-center gap-4 border-t border-border bg-surface-2/60 px-3 font-mono text-[10.5px] text-subtle">
        <span className="flex items-center gap-1">
          {savedFlash ? (
            <CheckIcon className="size-3 text-success" />
          ) : (
            <span className={cn("size-1.5 rounded-full", saveState === "error" ? "bg-danger" : saveState === "saving" ? "animate-pulse bg-accent" : "bg-success")} />
          )}
          {saveState === "error" ? "Couldn't save" : saveState === "saving" ? "Saving…" : "Saved"}
        </span>
        <span className="ml-auto hidden sm:inline">{theme.name}</span>
        {wb.active && (
          <>
            <span>Ln {wb.cursor.line}, Col {wb.cursor.col}</span>
            <span className="hidden sm:inline">Spaces: {prefs.tabSize}</span>
            <span>{languageOf(wb.active)}</span>
          </>
        )}
      </footer>

      <CommandPalette project={project} />
    </div>
  );
}
