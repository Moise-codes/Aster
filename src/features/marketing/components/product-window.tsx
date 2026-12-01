"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronRightIcon,
  CommandIcon,
  FilesIcon,
  GitBranchIcon,
  MoreHorizontalIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  TerminalIcon,
} from "lucide-react";

import { AsterMark } from "@/components/brand";
import { cn } from "@/lib/utils";

import { CodeBlock } from "@/features/marketing/components/code";

type StudioFile = {
  id: string;
  name: string;
  kind: "tsx" | "ts";
  code: string;
};

const files: StudioFile[] = [
  {
    id: "task-list",
    name: "task-list.tsx",
    kind: "tsx",
    code: `"use client";

import { useOptimistic } from "react";
import { api } from "@/convex/_generated/api";
import { TaskRow } from "./task-row";

export function TaskList({ tasks }: TaskListProps) {
  const [optimistic, addOptimistic] = useOptimistic(
    tasks,
    (state, next: Task) => [...state, next],
  );

  return (
    <div className="flex flex-col gap-1">
      {optimistic.map((task) => (
        <TaskRow key={task._id} task={task} />
      ))}
    </div>
  );
}`,
  },
  {
    id: "task-row",
    name: "task-row.tsx",
    kind: "tsx",
    code: `"use client";

import { CheckIcon } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export function TaskRow({ task }: { task: Task }) {
  const toggle = useMutation(api.tasks.toggle);
  const pending = task.status === "pending";

  return (
    <button
      onClick={() => toggle({ id: task._id })}
      className="group flex items-center gap-2"
    >
      <CheckIcon
        className={task.done ? "text-mint" : "text-muted-foreground"}
      />
      <span className={task.done ? "line-through" : undefined}>
        {task.title}
      </span>
    </button>
  );
}`,
  },
  {
    id: "tasks",
    name: "tasks.ts",
    kind: "ts",
    code: `import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db.query("tasks").collect();
  },
});

export const toggle = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, { id }) => {
    const task = await ctx.db.get(id);
    if (!task) throw new Error("Task not found");
    await ctx.db.patch(id, { done: !task.done });
  },
});`,
  },
  {
    id: "layout",
    name: "layout.tsx",
    kind: "tsx",
    code: `import { ClerkProvider } from "@clerk/nextjs";
import { ConvexClientProvider } from "@/components/providers";

export default function RootLayout({ children }: LayoutProps) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body>
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}`,
  },
];

type AgentRun = {
  id: string;
  label: string;
  steps: string[];
  edits: { file: string; delta: string }[];
  result: string;
  open: string;
};

const agentRuns: AgentRun[] = [
  {
    id: "optimistic",
    label: "Adjust how tasks appear in the list",
    steps: [
      "Read the task list and row components",
      "Adjusted the task row layout",
      "Updated the task list markup",
      "Review the changes in the editor",
    ],
    edits: [
      { file: "task-list.tsx", delta: "+8 −2" },
      { file: "task-row.tsx", delta: "+5 −2" },
    ],
    result: "Example changes · review in editor",
    open: "task-list",
  },
  {
    id: "auth",
    label: "Review task data operations",
    steps: [
      "Read the task query and mutation",
      "Reviewed the task list query",
      "Reviewed the task toggle mutation",
      "Review the files in the editor",
    ],
    edits: [
      { file: "tasks.ts", delta: "+2 −1" },
    ],
    result: "Example changes · review in editor",
    open: "tasks",
  },
  {
    id: "route",
    label: "Review app layout providers",
    steps: [
      "Read the root app layout",
      "Reviewed the auth provider",
      "Reviewed the project provider",
      "Review the files in the editor",
    ],
    edits: [
      { file: "layout.tsx", delta: "+3 −1" },
    ],
    result: "Example changes · review in editor",
    open: "layout",
  },
];

const initialTasks = [
  { id: "t1", title: "Review the pricing page copy", done: true },
  { id: "t2", title: "Ship the agent diff viewer", done: false },
  { id: "t3", title: "Invite 3 design partners", done: false },
];

const activity = [
  { icon: FilesIcon, label: "Explorer", active: true },
  { icon: SearchIcon, label: "Search" },
  { icon: GitBranchIcon, label: "Source control" },
];

const kindDot: Record<StudioFile["kind"], string> = {
  tsx: "bg-sky",
  ts: "bg-amber",
};

export const ProductWindow = ({ className }: { className?: string }) => {
  const [activeFile, setActiveFile] = useState(files[0].id);
  const [view, setView] = useState<"code" | "preview">("code");
  const [runIndex, setRunIndex] = useState<number | null>(null);
  const [visibleSteps, setVisibleSteps] = useState(0);
  const [tasks, setTasks] = useState(initialTasks);

  const activeRun = runIndex === null ? null : agentRuns[runIndex];
  const running = activeRun !== null && visibleSteps < activeRun.steps.length;
  const complete = activeRun !== null && visibleSteps >= activeRun.steps.length;
  const file = files.find((item) => item.id === activeFile) ?? files[0];

  useEffect(() => {
    if (!activeRun || visibleSteps >= activeRun.steps.length) return;

    const timer = window.setTimeout(() => {
      setVisibleSteps((value) => value + 1);
    }, 700);

    return () => window.clearTimeout(timer);
  }, [activeRun, visibleSteps]);

  const startRun = (index: number) => {
    setRunIndex(index);
    setVisibleSteps(0);
  };

  const openFile = (id: string) => {
    setActiveFile(id);
    setView("code");
  };

  const toggleTask = (id: string) =>
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    );

  return (
    <div className={cn("relative", className)}>
      <div
        aria-hidden="true"
        className="absolute -inset-x-10 -top-16 bottom-10 rounded-[60px] bg-mint/[0.05] blur-3xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0b0d0c] shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)]">
        {/* Title bar */}
        <div className="flex h-10 items-center gap-3 border-b border-white/[0.07] bg-[#101211] px-3">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#3b3f3c]" />
            <span className="size-2.5 rounded-full bg-[#3b3f3c]" />
            <span className="size-2.5 rounded-full bg-[#3b3f3c]" />
          </div>
          <div className="hidden items-center gap-2 pl-2 sm:flex">
            <AsterMark className="size-3.5 text-white/80" />
            <span className="font-display text-[11px] font-medium uppercase tracking-[0.12em] text-white/70">
              Aster
            </span>
          </div>
          <div className="mx-auto hidden h-7 w-60 items-center justify-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.03] text-[11px] text-white/60 lg:flex">
            <SearchIcon className="size-2.5" />
            Search files, symbols and AI actions
            <span className="ml-1 font-code text-[10px] text-white/45">⌘K</span>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <div className="flex items-center rounded-md border border-white/[0.08] bg-white/[0.03] p-0.5">
              {(["code", "preview"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setView(option)}
                  aria-pressed={view === option}
                  className={cn(
                    "rounded px-2 py-1 text-[11px] capitalize transition-colors",
                    view === option
                      ? "bg-white/10 text-white/85"
                      : "text-white/35 hover:text-white/70",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
            <span className="hidden items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[11px] text-white/65 sm:flex">
              <span className="size-1 rounded-full bg-mint" />
              main
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:h-[500px] sm:flex-row">
          {/* Activity bar */}
          <div className="hidden w-11 shrink-0 flex-col items-center gap-1 border-r border-white/[0.06] bg-[#0d0f0e] py-2 sm:flex">
            {activity.map((item) => (
              <span
                key={item.label}
                aria-hidden="true"
                className={cn(
                  "relative flex size-8 items-center justify-center rounded-md text-white/35",
                  item.active && "bg-white/[0.06] text-white/85",
                )}
              >
                {item.active && (
                  <span className="absolute -left-2 h-4 w-0.5 rounded-full bg-mint" />
                )}
                <item.icon className="size-[15px]" />
              </span>
            ))}
            <span className="mt-auto flex size-8 items-center justify-center rounded-md bg-mint/10 text-mint">
              <AsterMark className="size-[15px]" accent="currentColor" />
            </span>
            <span className="flex size-8 items-center justify-center rounded-md text-white/30">
              <SettingsIcon className="size-[15px]" />
            </span>
          </div>

          {/* Explorer */}
          <div className="hidden w-[196px] shrink-0 flex-col border-r border-white/[0.06] bg-[#0d0f0e] sm:flex">
            <div className="flex h-8 items-center justify-between px-3 text-[10.5px] font-medium uppercase tracking-[0.12em] text-white/65">
              Explorer
              <MoreHorizontalIcon className="size-3" />
            </div>
            <div className="px-1.5 py-1">
              <div className="flex h-[22px] items-center gap-1.5 px-1.5 text-[11px] text-white/45">
                <ChevronRightIcon className="size-3 rotate-90 text-white/30" />
                app
              </div>
              <div className="flex h-[22px] items-center gap-1.5 pl-4 pr-1.5 text-[11px] text-white/45">
                <ChevronRightIcon className="size-3 rotate-90 text-white/30" />
                dashboard
              </div>
              {files.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openFile(item.id)}
                  aria-current={item.id === activeFile ? "true" : undefined}
                  className={cn(
                    "ml-5 flex h-[22px] w-[calc(100%-20px)] items-center gap-1.5 rounded px-1.5 text-left text-[11px] transition-colors",
                    item.id === activeFile
                      ? "bg-white/[0.07] text-white/90"
                      : "text-white/45 hover:bg-white/[0.04] hover:text-white/75",
                  )}
                >
                  <span
                    className={cn("size-1 shrink-0 rounded-full", kindDot[item.kind])}
                  />
                  <span className="truncate">{item.name}</span>
                </button>
              ))}
              <div className="mt-1 flex h-[22px] items-center gap-1.5 px-1.5 text-[11px] text-white/35">
                <ChevronRightIcon className="size-3 text-white/30" />
                convex
              </div>
            </div>
            <div className="mt-2 border-t border-white/[0.05] px-3 py-2">
              <p className="text-[10.5px] uppercase tracking-[0.12em] text-white/60">
                Outline
              </p>
              <div className="mt-2 space-y-1.5">
                <p className="flex items-center gap-1.5 font-code text-[10px] text-white/40">
                  <span className="text-mint/70">ƒ</span> TaskList
                </p>
                <p className="flex items-center gap-1.5 font-code text-[10px] text-white/40">
                  <span className="text-sky">◇</span> useOptimistic
                </p>
              </div>
            </div>
            <p className="mt-auto px-3 py-2 font-code text-[10.5px] leading-relaxed text-white/55">
              Click a file or run
              <br />
              a task in the agent →
            </p>
          </div>

          {/* Editor */}
          <div className="flex min-w-0 flex-1 flex-col bg-[#0b0d0c]">
            <div className="flex h-8 items-stretch overflow-x-auto border-b border-white/[0.06] bg-[#0d0f0e]">
              {files.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openFile(item.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 border-r border-white/[0.06] px-3 text-[11px] transition-colors",
                    item.id === activeFile
                      ? "bg-[#0b0d0c] text-white/80"
                      : "text-white/35 hover:text-white/65",
                  )}
                >
                  <span
                    className={cn("size-1.5 rounded-full", kindDot[item.kind])}
                  />
                  {item.name}
                </button>
              ))}
            </div>

              <div className="flex h-7 items-center gap-1.5 border-b border-white/[0.04] px-3 text-[11px] text-white/55 sm:px-4">
              <span className="hidden sm:inline">app</span>
              <ChevronRightIcon className="hidden size-2.5 sm:inline" />
              <span className="hidden sm:inline">dashboard</span>
              <ChevronRightIcon className="hidden size-2.5 sm:inline" />
              <span className="text-white/60">{file.name}</span>
              {complete && (
                <span className="ml-auto flex items-center gap-1 rounded bg-mint/[0.08] px-1.5 py-0.5 text-[10px] text-mint/90">
                  <AsterMark className="size-2.5" accent="currentColor" />
                  Example edit
                </span>
              )}
            </div>

            {view === "code" ? (
              <div className="relative min-h-0 flex-1 overflow-hidden py-2">
                <CodeBlock
                  code={file.code}
                  highlight={complete ? [7, 8, 9, 10, 11] : []}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0b0d0c] via-[#0b0d0c]/70 to-transparent" />
                {complete && (
                  <div className="animate-tick absolute bottom-3 left-3 flex items-center gap-2 rounded-md border border-mint/20 bg-[#102018]/90 px-2.5 py-1.5 text-[11px] text-mint/90 backdrop-blur">
                    <AsterMark className="size-3" accent="currentColor" />
                    {activeRun.result}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex min-h-[280px] flex-1 items-center justify-center overflow-hidden bg-[#070908] p-4">
                <div className="w-full max-w-[320px] overflow-hidden rounded-xl border border-black/10 bg-[#f7f8f4] text-[#0d110e] shadow-2xl">
                  <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-3">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.18em] text-black/40">
                        Today
                      </p>
                      <p className="mt-0.5 text-[15px] font-semibold tracking-tight">
                        Tasks
                      </p>
                    </div>
                    <span className="flex size-6 items-center justify-center rounded-full bg-black text-white">
                      <PlusIcon className="size-3" />
                    </span>
                  </div>
                  <div className="divide-y divide-black/[0.05]">
                    {tasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-black/[0.03]"
                      >
                        <span
                          className={cn(
                            "flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors",
                            task.done
                              ? "border-[#128649] bg-[#128649] text-white"
                              : "border-black/20 text-transparent",
                          )}
                        >
                          <CheckIcon className="size-2.5" />
                        </span>
                        <span
                          className={cn(
                            "text-[12px]",
                            task.done
                              ? "text-black/40 line-through"
                              : "text-black/80",
                          )}
                        >
                          {task.title}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="border-t border-black/[0.06] px-4 py-2 text-[10.5px] text-black/55">
                    Click a row — the preview is live.
                  </p>
                </div>
              </div>
            )}

            <div className="flex h-6 items-center gap-3 border-t border-white/[0.06] bg-[#0d0f0e] px-3 text-[9px] text-white/35">
              <span className="flex items-center gap-1 text-mint/80">
                <GitBranchIcon className="size-2.5" /> main*
              </span>
              <span className="hidden sm:inline">TypeScript</span>
              <span className="ml-auto flex items-center gap-2">
                <span className="hidden sm:inline">Ln 14, Col 8</span>
                <span className="rounded bg-white/[0.06] px-1.5 text-white/50">
                  Aster AI
                </span>
              </span>
            </div>
          </div>

          {/* Agent panel */}
          <div className="flex h-[268px] shrink-0 flex-col border-t border-white/[0.07] bg-[#0d0f0e] sm:h-auto sm:w-[292px] sm:border-l sm:border-t-0">
            <div className="flex h-8 shrink-0 items-center gap-2 border-b border-white/[0.06] px-3">
              <AsterMark className="size-3.5 text-white/80" />
              <span className="text-[11px] font-medium text-white/80">
                Aster AI
              </span>
              <span className="rounded bg-mint/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-mint/90">
                Agent
              </span>
              <span className="ml-auto flex items-center gap-1 font-code text-[10px] text-white/55">
                sonnet-4.5
              </span>
            </div>

            <div
              className="flex-1 space-y-3 overflow-y-auto p-3"
              aria-live="polite"
            >
              {!activeRun && (
                <>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-white/55">
                    Try a task
                  </p>
                  <div className="space-y-1.5">
                    {agentRuns.map((run, index) => (
                      <button
                        key={run.id}
                        type="button"
                        onClick={() => startRun(index)}
                        className="group flex w-full items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-left text-[11px] text-white/60 transition-colors hover:border-mint/25 hover:bg-mint/[0.06] hover:text-white/90"
                      >
                        <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/40 transition-colors group-hover:bg-mint/15 group-hover:text-mint">
                          <PlayIcon className="size-2" />
                        </span>
                        {run.label}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-lg border border-white/[0.07] bg-[#0a0c0b] p-2.5">
                    <p className="text-[12px] leading-relaxed text-white/60">
                      The agent reads the repo, edits files and runs the build
                      before it reports back.
                    </p>
                  </div>
                </>
              )}

              {activeRun && (
                <>
                  <div className="ml-auto w-fit max-w-[92%] rounded-xl rounded-br-sm bg-white/[0.07] px-3 py-2 text-[11px] leading-relaxed text-white/70">
                    {activeRun.label}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] text-white/60">
                      <AsterMark className="size-3 text-mint/70" accent="currentColor" />
                      {running
                        ? `Step ${Math.min(visibleSteps + 1, activeRun.steps.length)} of ${activeRun.steps.length}`
                        : "Done"}
                    </div>

                    {activeRun.steps.slice(0, visibleSteps).map((step) => (
                      <div
                        key={step}
                        className="animate-tick flex items-start gap-2 text-[11px] leading-relaxed text-white/60"
                      >
                        <span className="mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full bg-mint/15 text-mint">
                          <CheckIcon className="size-2.5" />
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}

                    {running && (
                      <div className="flex items-start gap-2 text-[11px] leading-relaxed text-white/45">
                        <span className="mt-1 flex size-3.5 shrink-0 items-center justify-center">
                          <span className="size-1.5 animate-pulse-soft rounded-full bg-mint" />
                        </span>
                        <span>
                          Working
                          <span className="animate-caret">…</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {complete && (
                    <div className="animate-tick overflow-hidden rounded-lg border border-white/[0.08] bg-[#0a0c0b]">
                      <div className="flex items-center justify-between border-b border-white/[0.06] px-2.5 py-1.5 text-[11px] text-white/65">
                        <span>Edits</span>
                        <span className="text-mint/70">
                          {activeRun.edits.length} files
                        </span>
                      </div>
                      <div className="space-y-1 p-2">
                        {activeRun.edits.map((edit) => (
                          <p
                            key={edit.file}
                            className="flex items-center gap-1.5 font-code text-[9.5px] text-white/55"
                          >
                            <AsterMark className="size-2.5 text-mint/60" accent="currentColor" />
                            {edit.file}
                            <span className="ml-auto text-mint/60">
                              {edit.delta}
                            </span>
                          </p>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 border-t border-white/[0.06] px-2.5 py-1.5 text-[11px] text-mint/90">
                        <TerminalIcon className="size-2.5" />
                        {activeRun.result}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="shrink-0 border-t border-white/[0.06] p-2.5">
              {activeRun ? (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      openFile(activeRun.open);
                      if (!complete) setVisibleSteps(activeRun.steps.length);
                    }}
                    className="flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md border border-white/[0.1] bg-white/[0.04] text-[10px] text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white"
                  >
                    <ArrowUpRightIcon className="size-2.5" />
                    Open file
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRunIndex(null);
                      setVisibleSteps(0);
                    }}
                    className="flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md bg-white text-[10px] font-medium text-[#0b0d0c] transition-opacity hover:opacity-90"
                  >
                    <PlusIcon className="size-2.5" />
                    New task
                  </button>
                </div>
              ) : (
                <div className="rounded-lg border border-white/[0.09] bg-white/[0.03] p-2.5">
                  <p className="text-[12px] leading-relaxed text-white/60">
                    Ask Aster to build, fix, refactor or explain…
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[10.5px] text-white/55">
                      <CommandIcon className="size-2.5" /> J to focus
                    </div>
                    <span className="flex size-5 items-center justify-center rounded bg-white text-[#0b0d0c]">
                      <ArrowUpRightIcon className="size-2.5" />
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
