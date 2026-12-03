"use client";

import {
  BotIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  FileCode2Icon,
  FilesIcon,
  GitBranchIcon,
  LoaderIcon,
  SearchIcon,
  Settings2Icon,
  SparklesIcon,
  TerminalIcon,
} from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { LogoMark } from "@/components/brand/logo";
import { Kbd } from "@/components/ui/badge";
import { highlight } from "@/features/marketing/lib/highlight";
import { cn } from "@/lib/utils";

const baseCode = [
  'import { Redis } from "./redis";',
  "",
  "export async function rateLimit(key: string) {",
  "  const count = await Redis.incr(key);",
  "  return count <= 100;",
  "}",
];

/** The lines the agent writes, inserted after line 3 of `baseCode`. */
const agentCode = [
  "  // Sliding window: 100 requests per minute",
  "  const window = Math.floor(Date.now() / 60_000);",
  "  const bucket = `rl:${key}:${window}`;",
  "  const count = await Redis.incr(bucket);",
  "  if (count === 1) await Redis.expire(bucket, 60);",
];

const steps = [
  { label: "Read src/lib/rate-limit.ts", detail: "1 file · 6 lines" },
  { label: "Plan sliding-window limiter", detail: "3 changes" },
  { label: "Edit rate-limit.ts", detail: "+5 −1" },
  { label: "Run npm test", detail: "24 passed" },
];

const tree = [
  { name: "src", depth: 0, folder: true, open: true },
  { name: "app", depth: 1, folder: true },
  { name: "lib", depth: 1, folder: true, open: true },
  { name: "rate-limit.ts", depth: 2, active: true },
  { name: "redis.ts", depth: 2 },
  { name: "auth.ts", depth: 2 },
  { name: "tests", depth: 1, folder: true },
  { name: "package.json", depth: 0 },
  { name: "README.md", depth: 0 },
];

/** Timeline, in ticks of 450ms: which step is active and how many agent lines are written. */
function useTimeline(active: boolean) {
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(reduce ? 40 : 0);

  useEffect(() => {
    if (!active || reduce) return;
    const id = window.setInterval(() => setTick((t) => (t >= 34 ? 0 : t + 1)), 450);
    return () => window.clearInterval(id);
  }, [active, reduce]);

  const step = tick < 3 ? 0 : tick < 7 ? 1 : tick < 15 ? 2 : tick < 20 ? 3 : 4;
  const written = Math.max(0, Math.min(agentCode.length, tick - 8));
  return { step, written };
}

export function ProductWindow({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const { step, written } = useTimeline(inView);

  const lines = [
    ...baseCode.slice(0, 3).map((text) => ({ text, added: false, removed: false })),
    ...agentCode.slice(0, written).map((text) => ({ text, added: true, removed: false })),
    { text: baseCode[3], added: false, removed: written > 3 },
    ...baseCode.slice(4).map((text) => ({ text, added: false, removed: false })),
  ];

  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border-strong bg-surface text-left shadow-elevated",
        className,
      )}
    >
      {/* Title bar */}
      <div className="flex h-10 items-center gap-3 border-b border-border bg-surface-2/60 px-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
        </div>
        <div className="mx-auto flex h-6 items-center gap-2 rounded-md border border-border bg-background/60 px-3 font-mono text-[10.5px] text-subtle">
          <SearchIcon className="size-3" />
          acme-api
          <Kbd className="h-4 text-[9px]">⌘P</Kbd>
        </div>
        <div className="w-12" />
      </div>

      <div className="flex h-[420px] sm:h-[460px]">
        {/* Activity bar */}
        <div className="hidden w-11 flex-col items-center gap-4 border-r border-border bg-surface-2/40 py-3 text-subtle sm:flex">
          <FilesIcon className="size-4 text-foreground" />
          <SearchIcon className="size-4" />
          <GitBranchIcon className="size-4" />
          <BotIcon className="size-4 text-accent-text" />
          <div className="flex-1" />
          <Settings2Icon className="size-4" />
        </div>

        {/* Explorer */}
        <div className="hidden w-48 shrink-0 flex-col border-r border-border lg:flex">
          <div className="text-eyebrow px-3 py-2.5 text-[9.5px] text-subtle">Explorer</div>
          <ul className="flex flex-col font-mono text-[11.5px]">
            {tree.map((item) => (
              <li
                key={item.name}
                className={cn(
                  "flex h-6 items-center gap-1.5 pr-2 text-muted",
                  item.active && "bg-accent-soft text-foreground",
                )}
                style={{ paddingLeft: 10 + item.depth * 12 }}
              >
                {item.folder ? (
                  item.open ? <ChevronDownIcon className="size-3" /> : <ChevronRightIcon className="size-3" />
                ) : (
                  <FileCode2Icon className={cn("size-3", item.active ? "text-accent-text" : "text-faint")} />
                )}
                {item.name}
              </li>
            ))}
          </ul>
        </div>

        {/* Editor */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-9 items-end border-b border-border bg-surface-2/30">
            <div className="flex h-full items-center gap-2 border-r border-border border-t-2 border-t-accent bg-surface px-3 font-mono text-[11px] text-foreground">
              <FileCode2Icon className="size-3 text-accent-text" />
              rate-limit.ts
            </div>
            <div className="hidden h-full items-center gap-2 border-r border-border px-3 font-mono text-[11px] text-subtle sm:flex">
              redis.ts
            </div>
          </div>
          <div className="px-3 py-1.5 font-mono text-[10.5px] text-subtle">
            src › lib › <span className="text-muted">rate-limit.ts</span> › <span className="text-code-fn">rateLimit</span>
          </div>
          <div className="relative flex-1 overflow-hidden py-1 font-mono text-[12px] leading-[22px] sm:text-[12.5px]">
            {lines.map((line, i) => (
              <div
                key={`${i}-${line.text}`}
                className={cn(
                  "flex pr-4 transition-colors duration-500",
                  line.added && "bg-success/[0.07]",
                  line.removed && "bg-danger/[0.08] opacity-50 [&_span]:line-through",
                )}
              >
                <span className="w-10 shrink-0 select-none pr-3 text-right text-faint">{i + 1}</span>
                <span
                  className={cn(
                    "w-3 shrink-0 select-none",
                    line.added && "text-success",
                    line.removed && "text-danger",
                  )}
                >
                  {line.added ? "+" : line.removed ? "−" : ""}
                </span>
                <span className="whitespace-pre">{highlight(line.text)}</span>
              </div>
            ))}
            {step === 2 && written < agentCode.length && (
              <span className="ml-[52px] inline-block h-4 w-[7px] animate-caret bg-accent align-middle" />
            )}
          </div>

          {/* Terminal */}
          <div className="h-[104px] border-t border-border bg-background/50 px-3 py-2 font-mono text-[11px] leading-5">
            <div className="mb-1 flex items-center gap-2 text-subtle">
              <TerminalIcon className="size-3" />
              <span className="text-foreground">Terminal</span>
              <span>Problems</span>
              <span>Output</span>
            </div>
            <div className="text-muted">
              <span className="text-accent-text">❯</span> npm test
            </div>
            {step >= 3 ? (
              <>
                <div className="text-subtle">✓ rate-limit.test.ts (8)</div>
                <div className={cn("transition-opacity", step >= 4 ? "text-success" : "opacity-0")}>
                  Tests 24 passed (24) · 412ms
                </div>
              </>
            ) : (
              <div className="text-faint">waiting for agent…</div>
            )}
          </div>
        </div>

        {/* Agent panel */}
        <div className="hidden w-[280px] shrink-0 flex-col border-l border-border bg-surface-2/30 md:flex">
          <div className="flex h-9 items-center gap-2 border-b border-border px-3 text-[12px]">
            <LogoMark className="size-4" />
            <span className="font-medium">Agent</span>
            <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[9.5px] text-accent-text">
              {step >= 4 ? "done" : "working"}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-3 overflow-hidden p-3">
            <div className="self-end rounded-2xl rounded-br-md bg-surface-3 px-3 py-2 text-[12px] leading-relaxed text-foreground">
              Our limiter never resets. Make it a 1-minute sliding window and run the tests.
            </div>
            <ol className="flex flex-col gap-1.5">
              {steps.map((s, i) => {
                const state = i < step ? "done" : i === step ? "active" : "todo";
                return (
                  <li
                    key={s.label}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11.5px] transition-all duration-500",
                      state === "active" ? "border-accent-line bg-accent-soft" : "border-border bg-surface",
                      state === "todo" && "opacity-40",
                    )}
                  >
                    <span className="flex size-4 items-center justify-center">
                      {state === "done" ? (
                        <CheckIcon className="size-3.5 text-success" />
                      ) : state === "active" ? (
                        <LoaderIcon className="size-3.5 animate-spin text-accent-text" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-faint" />
                      )}
                    </span>
                    <span className={cn("truncate", state === "active" ? "text-foreground" : "text-muted")}>
                      {s.label}
                    </span>
                    <span className="ml-auto shrink-0 font-mono text-[10px] text-subtle">{s.detail}</span>
                  </li>
                );
              })}
            </ol>
            <AnimatePresence>
              {step >= 4 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border border-border bg-surface p-2.5 text-[11.5px] leading-relaxed text-muted"
                >
                  Counts now live in per-minute buckets that expire on their own. All 24 tests pass.
                  <div className="mt-2 flex gap-1.5">
                    <span className="rounded-md bg-accent px-2 py-1 text-[10.5px] font-medium text-accent-foreground">
                      Keep changes
                    </span>
                    <span className="rounded-md border border-border-strong px-2 py-1 text-[10.5px] text-muted">
                      Review diff
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mt-auto flex items-center gap-2 rounded-xl border border-border bg-surface px-2.5 py-2 text-[11px] text-subtle">
              <SparklesIcon className="size-3.5 text-accent-text" />
              Ask, or describe a task…
              <Kbd className="ml-auto h-4 text-[9px]">⌘L</Kbd>
            </div>
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex h-6 items-center gap-3 border-t border-border bg-surface-2/60 px-3 font-mono text-[10px] text-subtle">
        <span className="flex items-center gap-1">
          <GitBranchIcon className="size-3" /> main
        </span>
        <span>TypeScript</span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-success" /> Agent ready
        </span>
        <span>Ln 4, Col 18</span>
      </div>
    </div>
  );
}
