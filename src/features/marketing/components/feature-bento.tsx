"use client";

import {
  AtSignIcon,
  CloudIcon,
  GitBranchIcon,
  GitCommitHorizontalIcon,
  LaptopIcon,
  LockKeyholeIcon,
  MonitorIcon,
  RefreshCwIcon,
  SparklesIcon,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Reveal } from "@/components/effects/reveal";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { Kbd } from "@/components/ui/badge";
import { Container, SectionHeading } from "@/components/ui/section";
import { highlight } from "@/features/marketing/lib/highlight";
import { cn } from "@/lib/utils";

function Card({
  title,
  body,
  children,
  className,
  delay = 0,
}: {
  title: string;
  body: string;
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className={cn("h-full", className)}>
      <SpotlightCard className="flex h-full flex-col">
        <div className="relative z-10 flex-1 p-5 pb-0 sm:p-6 sm:pb-0">{children}</div>
        <div className="relative z-10 p-5 pt-5 sm:p-6">
          <h3 className="text-[17px] font-medium tracking-tight text-foreground">{title}</h3>
          <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{body}</p>
        </div>
      </SpotlightCard>
    </Reveal>
  );
}

/** Ghost-text completion that types, pauses, then gets accepted with Tab. */
function GhostCompletion() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(0); // 0 typing ghost, 1 shown, 2 accepted

  useEffect(() => {
    if (!inView || reduce) return;
    const timings = [1400, 1600, 2200];
    const id = window.setTimeout(() => setPhase((p) => (p + 1) % 3), timings[phase]);
    return () => window.clearTimeout(id);
  }, [phase, inView, reduce]);

  const typed = "export function formatPrice(cents: number, currency = \"RWF\") {";
  const ghost = [
    "  return new Intl.NumberFormat(\"en-RW\", {",
    "    style: \"currency\",",
    "    currency,",
    "  }).format(cents / 100);",
    "}",
  ];
  const shown = reduce ? 2 : phase;

  return (
    <div ref={ref} className="overflow-hidden rounded-xl border border-border bg-background/60 p-4 font-mono text-[12px] leading-[22px]">
      <div className="whitespace-pre">{highlight(typed)}</div>
      {ghost.map((line, i) => (
        <div
          key={i}
          style={{ transitionDelay: shown === 1 ? `${i * 60}ms` : "0ms" }}
          className={cn(
            "whitespace-pre transition-opacity duration-300",
            shown === 0 && "opacity-0",
            shown === 1 && "opacity-45 [&_span]:!text-subtle",
          )}
        >
          {highlight(line)}
        </div>
      ))}
      <div className="mt-3 flex items-center gap-2 font-sans text-[11px] text-subtle">
        <Kbd className={cn("transition-colors", shown === 2 && "border-accent-line bg-accent-soft text-accent-text")}>Tab</Kbd>
        {shown === 2 ? "Accepted" : "to accept"}
      </div>
    </div>
  );
}

function InlineEdit() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-background/60 p-4 font-mono text-[12px] leading-[22px]">
      <div className="whitespace-pre text-faint">{"const users = await db.users.all();"}</div>
      <div className="-mx-4 my-1 border-y border-accent-line bg-accent-soft/50 px-4 py-2">
        <div className="mb-2 flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 font-sans text-[12px] text-foreground shadow-elevated">
          <SparklesIcon className="size-3.5 text-accent-text" />
          only active users, newest first
          <Kbd className="ml-auto">↵</Kbd>
        </div>
        <div className="whitespace-pre">{highlight("const users = await db.users")}</div>
        <div className="whitespace-pre">{highlight('  .where({ status: "active" })')}</div>
        <div className="whitespace-pre">{highlight('  .orderBy("createdAt", "desc");')}</div>
      </div>
      <div className="whitespace-pre text-faint">{"return users.map(toDTO);"}</div>
    </div>
  );
}

function ContextChat() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="self-end rounded-2xl rounded-br-md bg-surface-3 px-3 py-2 text-[12.5px] text-foreground">
        Why does{" "}
        <span className="inline-flex items-center gap-0.5 rounded bg-accent-soft px-1 font-mono text-[11px] text-accent-text">
          <AtSignIcon className="size-2.5" />
          checkout.ts
        </span>{" "}
        charge twice on retry?
      </div>
      <div className="rounded-2xl rounded-bl-md border border-border bg-surface-2/60 px-3 py-2 text-[12.5px] leading-relaxed text-muted">
        <span className="text-foreground">createCharge</span> runs before the idempotency key is saved, so a retry after a
        timeout creates a second charge. Move the key write up two lines.
      </div>
      <div className="flex flex-wrap gap-1">
        {["checkout.ts", "payments.ts", "retry.ts"].map((f) => (
          <span key={f} className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-subtle">
            {f}
          </span>
        ))}
      </div>
    </div>
  );
}

function TerminalPreview() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-xl border border-border bg-background/70 p-3 font-mono text-[10.5px] leading-5">
        <div className="text-muted"><span className="text-accent-text">❯</span> npm run dev</div>
        <div className="text-subtle">ready on :3000</div>
        <div className="text-success">✓ compiled in 212ms</div>
        <div className="text-subtle">GET / 200</div>
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-surface-2">
        <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
          <span className="size-1.5 rounded-full bg-border-strong" />
          <span className="ml-1 truncate rounded bg-background/60 px-1.5 font-mono text-[9px] text-subtle">localhost:3000</span>
          <RefreshCwIcon className="ml-auto size-2.5 text-subtle" />
        </div>
        <div className="flex flex-col gap-1.5 p-2.5">
          <span className="h-2 w-2/3 rounded-full bg-foreground/70" />
          <span className="h-1.5 w-full rounded-full bg-border-strong" />
          <span className="h-1.5 w-4/5 rounded-full bg-border-strong" />
          <span className="mt-1 h-4 w-1/3 rounded-md bg-accent" />
        </div>
      </div>
    </div>
  );
}

function GitGraph() {
  const commits = [
    { msg: "feat: team invitations", lane: 1, head: true },
    { msg: "test: invite expiry", lane: 1 },
    { msg: "fix: double charge on retry", lane: 0 },
    { msg: "chore: bump deps", lane: 0 },
  ];
  return (
    <ul className="flex flex-col gap-2 font-mono text-[11px]">
      {commits.map((c) => (
        <li key={c.msg} className="flex items-center gap-2.5">
          <span className="flex w-8 justify-start" style={{ paddingLeft: c.lane * 14 }}>
            <GitCommitHorizontalIcon className={cn("size-3.5", c.lane ? "text-accent-text" : "text-subtle")} />
          </span>
          <span className={cn("truncate", c.head ? "text-foreground" : "text-muted")}>{c.msg}</span>
          {c.head && (
            <span className="ml-auto flex items-center gap-1 rounded bg-accent-soft px-1.5 text-[9.5px] text-accent-text">
              <GitBranchIcon className="size-2.5" /> invites
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function Sync() {
  return (
    <div className="flex items-center justify-center gap-3 py-2">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-surface-2 text-muted">
        <LaptopIcon className="size-6" />
      </div>
      <div className="relative h-px w-16 overflow-hidden bg-border-strong">
        <motion.span
          className="absolute inset-y-0 w-6 bg-gradient-to-r from-transparent via-accent to-transparent"
          animate={{ x: [-24, 64] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <div className="flex size-14 items-center justify-center rounded-2xl border border-accent-line bg-accent-soft text-accent-text">
        <CloudIcon className="size-6" />
      </div>
      <div className="relative h-px w-16 overflow-hidden bg-border-strong">
        <motion.span
          className="absolute inset-y-0 w-6 bg-gradient-to-r from-transparent via-accent to-transparent"
          animate={{ x: [-24, 64] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
        />
      </div>
      <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-surface-2 text-muted">
        <MonitorIcon className="size-6" />
      </div>
    </div>
  );
}

function Privacy() {
  return (
    <div className="flex flex-col gap-2">
      {[
        ["Desktop files stay on your machine", true],
        ["Bring your own model key", true],
        ["We don't train models on your code", true],
      ].map(([label]) => (
        <div key={label as string} className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-2/60 px-3 py-2 text-[12.5px] text-muted">
          <LockKeyholeIcon className="size-3.5 text-accent-text" />
          {label}
        </div>
      ))}
    </div>
  );
}

export function FeatureBento() {
  return (
    <section id="product" className="relative scroll-mt-24 py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="The editor"
            title="Everything an expert reaches for."
            description="A fast, familiar editor first. Then AI woven into every place you already work: the cursor, the selection, the sidebar and the terminal."
          />
        </Reveal>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          <Card
            className="md:col-span-2"
            title="Completions that finish your thought"
            body="Multi-line suggestions that read the code around your cursor. Accept with Tab, keep typing to ignore."
          >
            <GhostCompletion />
          </Card>
          <Card delay={0.05} title="Edit in place with ⌘K" body="Select code, say what you want, review the diff where it stands.">
            <InlineEdit />
          </Card>
          <Card title="Chat that knows your project" body="Mention files, folders or docs with @ and get answers grounded in your code.">
            <ContextChat />
          </Card>
          <Card
            delay={0.05}
            className="md:col-span-2"
            title="Terminal and live preview, built in"
            body="Run your dev server beside your code. The agent reads the same output you do, so errors never get lost in translation."
          >
            <TerminalPreview />
          </Card>
          <Card title="Git without leaving the flow" body="Stage, commit, branch and write commit messages from the editor.">
            <GitGraph />
          </Card>
          <Card delay={0.05} title="Browser and desktop, one workspace" body="Start a change on your laptop, finish it in any browser. Settings follow you.">
            <Sync />
          </Card>
          <Card delay={0.1} title="Private by default" body="Your code is yours. You decide what context is sent to a model, and when.">
            <Privacy />
          </Card>
        </div>
      </Container>
    </section>
  );
}
