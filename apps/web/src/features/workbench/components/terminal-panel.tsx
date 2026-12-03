"use client";

import { ExternalLinkIcon, GlobeIcon, PlusIcon, RotateCwIcon, TerminalIcon, XIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useState, type FormEvent } from "react";

import { BuiltinShell } from "@/features/workbench/components/builtin-shell";
import { useWorkbench } from "@/features/workbench/store";
import { ApiError, runtimeApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useServerConfig } from "@/stores/config";
import { useProjects, type OpenProject as Project } from "@/stores/projects";

// xterm touches `window` on import, so the session only ever renders in the browser.
const TerminalSession = dynamic(() => import("@/features/workbench/components/terminal-session").then((m) => m.TerminalSession), { ssr: false });

type Tab = { id: string; kind: "terminal"; title: string } | { id: "preview"; kind: "preview"; title: string };

const tabClass = (active: boolean) =>
  cn(
    "group flex h-9 shrink-0 items-center gap-1.5 border-b-2 px-2 text-[12px] transition-colors",
    active ? "border-accent text-foreground" : "border-transparent text-subtle hover:text-muted",
  );

function PreviewPane({ project, suggestedPort }: { project: Project; suggestedPort: number | null }) {
  const [port, setPort] = useState<string>(suggestedPort ? String(suggestedPort) : project.template === "static" ? "" : "3000");
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [frameKey, setFrameKey] = useState(0);

  const open = async (event?: FormEvent) => {
    event?.preventDefault();
    setError("");
    const value = port.trim() === "" ? 0 : Number(port);
    if (!Number.isInteger(value) || (value !== 0 && (value < 1024 || value > 65535))) {
      setError("Use a port from 1024 to 65535, or leave it empty to serve the files directly.");
      return;
    }
    try {
      const { url } = await runtimeApi.previewUrl(project.id, value);
      setSrc(url);
      setFrameKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't open the preview.");
    }
  };

  return (
    <div className="flex h-full flex-col">
      <form onSubmit={open} className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-3 text-[12px]">
        <label htmlFor="preview-port" className="text-subtle">Port</label>
        <input
          id="preview-port"
          value={port}
          onChange={(e) => setPort(e.target.value.replace(/[^0-9]/g, ""))}
          placeholder="files"
          inputMode="numeric"
          className="h-7 w-20 rounded-md border border-border-strong bg-surface-2 px-2 font-mono text-foreground outline-none focus:border-accent-line"
        />
        <button type="submit" className="h-7 rounded-md bg-accent px-2.5 font-medium text-accent-foreground">
          {src ? "Update" : "Open preview"}
        </button>
        {suggestedPort && String(suggestedPort) !== port && (
          <button type="button" onClick={() => setPort(String(suggestedPort))} className="text-accent-text hover:underline">
            Use {suggestedPort}
          </button>
        )}
        {src && (
          <span className="ml-auto flex items-center gap-1">
            <button type="button" onClick={() => setFrameKey((k) => k + 1)} aria-label="Reload preview" className="flex size-7 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground">
              <RotateCwIcon className="size-3.5" />
            </button>
            <a href={src} target="_blank" rel="noreferrer" aria-label="Open preview in a new tab" className="flex size-7 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground">
              <ExternalLinkIcon className="size-3.5" />
            </a>
          </span>
        )}
      </form>
      {error && <p className="border-b border-border px-3 py-2 text-[12px] text-danger">{error}</p>}
      {src ? (
        <iframe
          key={frameKey}
          src={src}
          title={`Preview of ${project.name}`}
          className="min-h-0 flex-1 bg-white"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads"
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-[12.5px] text-subtle">
          <GlobeIcon className="size-5" />
          <p className="max-w-sm leading-relaxed">
            Start a dev server in the terminal (for example <code className="font-mono text-muted">npm run dev</code>) and open its port, or leave the port
            empty to serve the project&apos;s files as a static site.
          </p>
        </div>
      )}
    </div>
  );
}

export function TerminalPanel({ project }: { project: Project }) {
  const toggle = useWorkbench((s) => s.toggle);
  const config = useServerConfig();
  const applyRemote = useProjects((s) => s.applyRemote);
  const [tabs, setTabs] = useState<Tab[]>([{ id: "t1", kind: "terminal", title: "Terminal" }]);
  const [active, setActive] = useState("t1");
  const [counter, setCounter] = useState(1);
  const [port, setPort] = useState<number | null>(null);

  const addTerminal = () => {
    const n = counter + 1;
    setCounter(n);
    const id = `t${n}`;
    setTabs((list) => [...list.filter((t) => t.kind === "terminal"), { id, kind: "terminal", title: `Terminal ${n}` }, ...list.filter((t) => t.kind === "preview")]);
    setActive(id);
  };

  const closeTab = useCallback((id: string) => {
    setTabs((list) => {
      const next = list.filter((t) => t.id !== id);
      setActive((current) => (current === id ? (next[next.length - 1]?.id ?? "") : current));
      return next;
    });
  }, []);

  const openPreview = () => {
    setTabs((list) => (list.some((t) => t.kind === "preview") ? list : [...list, { id: "preview", kind: "preview", title: "Preview" }]));
    setActive("preview");
  };

  const onFiles = useCallback((changes: Record<string, string | null>) => applyRemote(project.id, changes), [applyRemote, project.id]);

  const runtime = config?.runtime ?? false;

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-border px-2">
        {runtime ? (
          <>
            <div role="tablist" aria-label="Panel" className="flex min-w-0 items-center overflow-x-auto [scrollbar-width:none]">
              {tabs.map((tab) => (
                <div key={tab.id} role="tab" aria-selected={active === tab.id} className={tabClass(active === tab.id)}>
                  <button type="button" onClick={() => setActive(tab.id)} className="flex items-center gap-1.5">
                    {tab.kind === "preview" ? <GlobeIcon className="size-3.5" /> : <TerminalIcon className="size-3.5" />}
                    {tab.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => closeTab(tab.id)}
                    aria-label={`Close ${tab.title}`}
                    className="flex size-4 items-center justify-center rounded opacity-0 hover:bg-surface-3 group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <XIcon className="size-3" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addTerminal} aria-label="New terminal" title="New terminal" className="flex size-6 shrink-0 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground">
              <PlusIcon className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={openPreview}
              className={cn("ml-1 flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-[11.5px] hover:bg-surface-3", port ? "text-accent-text" : "text-subtle hover:text-foreground")}
            >
              <GlobeIcon className="size-3.5" /> {port ? `Preview :${port}` : "Preview"}
            </button>
          </>
        ) : (
          <span className={tabClass(true)}>
            <TerminalIcon className="size-3.5" /> Terminal
          </span>
        )}
        <button type="button" onClick={() => toggle("panelOpen")} aria-label="Close panel" className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground">
          <XIcon className="size-3.5" />
        </button>
      </div>

      <div className="min-h-0 flex-1">
        {!config ? null : !runtime ? (
          <BuiltinShell project={project} />
        ) : tabs.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <button type="button" onClick={addTerminal} className="flex items-center gap-1.5 rounded-lg border border-border-strong px-3 py-1.5 text-[12.5px] text-muted hover:text-foreground">
              <PlusIcon className="size-3.5" /> New terminal
            </button>
          </div>
        ) : (
          tabs.map((tab) =>
            tab.kind === "terminal" ? (
              <TerminalSession
                key={tab.id}
                projectId={project.id}
                visible={active === tab.id}
                onPort={setPort}
                onFiles={onFiles}
                onExit={() => closeTab(tab.id)}
              />
            ) : (
              <div key={tab.id} className="h-full" hidden={active !== tab.id}>
                <PreviewPane project={project} suggestedPort={port} />
              </div>
            ),
          )
        )}
      </div>
    </div>
  );
}
