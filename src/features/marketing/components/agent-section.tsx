"use client";

import {
  CheckCircle2Icon,
  CircleDashedIcon,
  FileCode2Icon,
  FlaskConicalIcon,
  ListChecksIcon,
  PenLineIcon,
  PlayIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Reveal } from "@/components/effects/reveal";
import { Container, SectionHeading } from "@/components/ui/section";
import { highlight } from "@/features/marketing/lib/highlight";
import { cn } from "@/lib/utils";

const DURATION = 6000;

const phases = [
  {
    id: "plan",
    icon: ListChecksIcon,
    title: "Plans before it types",
    body: "It reads the files that matter, then shows you a step-by-step plan you can edit before a single line changes.",
  },
  {
    id: "write",
    icon: PenLineIcon,
    title: "Writes across your codebase",
    body: "Multi-file edits land as reviewable diffs, in your style, using the patterns your project already follows.",
  },
  {
    id: "run",
    icon: PlayIcon,
    title: "Runs and checks its work",
    body: "It installs, builds and tests in a real terminal, reads the errors, and fixes them before calling a task done.",
  },
  {
    id: "review",
    icon: ShieldCheckIcon,
    title: "Leaves the judgment to you",
    body: "Every change is grouped, explained and reversible. Keep it all, keep some, or send it back with a note.",
  },
] as const;

type PhaseId = (typeof phases)[number]["id"];

function Pane({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 p-5 sm:p-7"
    >
      {children}
    </motion.div>
  );
}

function PlanVisual() {
  const items = [
    ["Add `invites` table with token + expiry", "db/schema.ts"],
    ["Create POST /api/invites route", "app/api/invites/route.ts"],
    ["Send email through existing mailer", "lib/mailer.ts"],
    ["Accept-invite page with error states", "app/invite/[token]/page.tsx"],
    ["Tests for expiry and reuse", "tests/invites.test.ts"],
  ];
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-2 text-sm">
        <span className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent-text">plan</span>
        <span className="text-muted">Team invitations by email</span>
      </div>
      <ol className="flex flex-col gap-2">
        {items.map(([label, file], i) => (
          <motion.li
            key={label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.12 }}
            className="flex items-start gap-3 rounded-xl border border-border bg-surface-2/60 px-3.5 py-3"
          >
            <span className="mt-0.5 font-mono text-[11px] text-accent-text">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[13.5px] text-foreground">{label.replace(/`/g, "")}</span>
              <span className="truncate font-mono text-[11px] text-subtle">{file}</span>
            </span>
          </motion.li>
        ))}
      </ol>
      <div className="mt-auto flex items-center gap-2 text-xs text-subtle">
        <CircleDashedIcon className="size-3.5" /> Waiting for your go-ahead · edit any step first
      </div>
    </div>
  );
}

function WriteVisual() {
  const diff = [
    { t: 'import { db } from "@/db";', k: " " },
    { t: 'import { sendInvite } from "@/lib/mailer";', k: "+" },
    { t: "", k: " " },
    { t: "export async function POST(req: Request) {", k: " " },
    { t: "  const { email, teamId } = await req.json();", k: " " },
    { t: "  const token = crypto.randomUUID();", k: "+" },
    { t: "  const expiresAt = Date.now() + 72 * 3600_000;", k: "+" },
    { t: "  await db.invites.insert({ email, teamId, token, expiresAt });", k: "+" },
    { t: "  await sendInvite(email, token);", k: "+" },
    { t: '  return Response.json({ ok: true }, { status: 201 });', k: "+" },
    { t: "  return new Response(null, { status: 501 });", k: "-" },
    { t: "}", k: " " },
  ];
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {["route.ts +6 −1", "schema.ts +9", "mailer.ts +14", "page.tsx +52"].map((f, i) => (
          <span
            key={f}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px]",
              i === 0 ? "border-accent-line bg-accent-soft text-foreground" : "border-border text-subtle",
            )}
          >
            <FileCode2Icon className="size-3" /> {f}
          </span>
        ))}
      </div>
      <div className="flex-1 overflow-hidden rounded-xl border border-border bg-background/60 py-2 font-mono text-[11.5px] leading-[21px]">
        {diff.map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.05 * i }}
            className={cn(
              "flex whitespace-pre pr-3",
              line.k === "+" && "bg-success/[0.08]",
              line.k === "-" && "bg-danger/[0.09] [&_span]:opacity-60",
            )}
          >
            <span
              className={cn(
                "w-7 shrink-0 select-none text-center",
                line.k === "+" ? "text-success" : line.k === "-" ? "text-danger" : "text-faint",
              )}
            >
              {line.k === " " ? "" : line.k === "-" ? "−" : "+"}
            </span>
            <span className="truncate">{highlight(line.t)}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function RunVisual() {
  const lines = [
    { t: "❯ npm test", c: "text-foreground" },
    { t: "✗ invites.test.ts › rejects expired token", c: "text-danger" },
    { t: "  expected 410, received 200", c: "text-subtle" },
    { t: "◆ agent: expiry check compares seconds to ms — fixing", c: "text-accent-text" },
    { t: "❯ npm test", c: "text-foreground" },
    { t: "✓ invites.test.ts (6)", c: "text-success" },
    { t: "✓ auth.test.ts (11)", c: "text-success" },
    { t: "Tests 17 passed (17) · 1.2s", c: "text-success" },
  ];
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2 font-mono text-[11px] text-subtle">
        <FlaskConicalIcon className="size-3.5 text-accent-text" /> terminal · zsh
      </div>
      <div className="flex-1 rounded-xl border border-border bg-background/70 p-4 font-mono text-[12px] leading-6">
        {lines.map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 * i }}
            className={line.c}
          >
            {line.t}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ReviewVisual() {
  const files = [
    ["db/schema.ts", "Invites table with unique token", true],
    ["app/api/invites/route.ts", "Create + email invite", true],
    ["lib/mailer.ts", "Invite template", true],
    ["app/invite/[token]/page.tsx", "Accept flow, expired + used states", false],
  ] as const;
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="rounded-xl border border-border bg-surface-2/60 p-4">
        <div className="flex items-center gap-2 text-sm text-foreground">
          <CheckCircle2Icon className="size-4 text-success" /> Team invitations are ready for review
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          4 files, 81 lines. Tokens expire after 72 hours and can be used once. 17 tests pass.
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {files.map(([file, note, kept], i) => (
          <motion.li
            key={file}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.1 }}
            className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3.5 py-2.5"
          >
            <span
              className={cn(
                "flex size-4 items-center justify-center rounded border text-[10px]",
                kept ? "border-accent bg-accent text-accent-foreground" : "border-border-strong",
              )}
            >
              {kept ? "✓" : ""}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-mono text-[11.5px] text-foreground">{file}</span>
              <span className="truncate text-[11.5px] text-subtle">{note}</span>
            </span>
          </motion.li>
        ))}
      </ul>
      <div className="mt-auto flex gap-2">
        <span className="rounded-full bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-foreground">Keep 3 files</span>
        <span className="rounded-full border border-border-strong px-3.5 py-1.5 text-xs text-muted">Send back with note</span>
      </div>
    </div>
  );
}

const visuals: Record<PhaseId, () => ReactNode> = {
  plan: PlanVisual,
  write: WriteVisual,
  run: RunVisual,
  review: ReviewVisual,
};

export function AgentSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px" });
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = inView && !paused && !reduce;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % phases.length), DURATION);
    return () => window.clearTimeout(id);
  }, [index, running]);

  const Visual = visuals[phases[index].id];

  return (
    <section id="agent" className="relative scroll-mt-24 py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="The agent"
            title="Hand it the task. Keep the judgment."
            description="Umuhanga's agent works the way a senior engineer does: understand first, change carefully, prove it works, then explain."
          />
        </Reveal>

        <div ref={ref} className="mt-16 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <div className="flex flex-col gap-2" role="tablist" aria-label="Agent workflow">
            {phases.map((phase, i) => {
              const active = i === index;
              const Icon = phase.icon;
              return (
                <button
                  key={phase.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    setIndex(i);
                    setPaused(true);
                  }}
                  className={cn(
                    "group relative overflow-hidden rounded-2xl border p-5 text-left transition-colors duration-300",
                    active ? "border-border-strong bg-surface" : "border-transparent hover:bg-surface/60",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-lg border transition-colors",
                        active ? "border-accent-line bg-accent-soft text-accent-text" : "border-border text-subtle",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className={cn("text-[17px] font-medium tracking-tight", active ? "text-foreground" : "text-muted")}>
                      {phase.title}
                    </span>
                    <span className="ml-auto font-mono text-[11px] text-faint">0{i + 1}</span>
                  </div>
                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="overflow-hidden pl-11 text-[14.5px] leading-relaxed text-muted"
                      >
                        <span className="block pt-3">{phase.body}</span>
                      </motion.p>
                    )}
                  </AnimatePresence>
                  {active && (
                    <span className="absolute inset-x-5 bottom-0 h-px overflow-hidden bg-border">
                      <motion.span
                        key={`${index}-${running}`}
                        className="block h-full origin-left bg-accent"
                        initial={{ scaleX: running ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: running ? DURATION / 1000 : 0, ease: "linear" }}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            aria-label={phases[index].title}
            className="relative min-h-[440px] overflow-hidden rounded-3xl border border-border bg-surface shadow-elevated"
          >
            <div aria-hidden="true" className="bg-dots mask-radial pointer-events-none absolute inset-0 opacity-50" />
            <AnimatePresence mode="wait">
              <Pane key={phases[index].id}>
                <Visual />
              </Pane>
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </section>
  );
}
