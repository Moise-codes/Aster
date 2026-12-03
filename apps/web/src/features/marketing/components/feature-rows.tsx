import {
  CheckIcon,
  CommandIcon,
  FileCode2Icon,
  GlobeIcon,
  PanelBottomIcon,
  RefreshCwIcon,
  SearchIcon,
} from "lucide-react";

import type { ReactNode } from "react";

import { Reveal } from "@/components/effects/reveal";
import { Kbd } from "@/components/ui/badge";
import { Container, Eyebrow } from "@/components/ui/section";
import { highlight } from "@/features/marketing/lib/highlight";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Visuals                                                             */
/* ------------------------------------------------------------------ */

function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {/* No frame: a soft light behind the product UI so it sits on the page itself. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--accent)_12%,transparent),transparent)] blur-2xl"
      />
      {children}
    </div>
  );
}

function EditorVisual() {
  const code = [
    'import { db } from "@/lib/db";',
    "",
    "export async function getInvoices(teamId: string) {",
    "  const rows = await db.invoices.findMany({",
    "    where: { teamId, status: \"open\" },",
    "    orderBy: { dueDate: \"asc\" },",
    "  });",
    "  return rows.map(toInvoice);",
    "}",
    "",
    "export function totalDue(invoices: Invoice[]) {",
    "  return invoices.reduce((sum, i) => sum + i.amount, 0);",
    "}",
  ];
  return (
    <Frame className="aspect-[16/12]">
      <div className="absolute inset-x-2 inset-y-2 overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-elevated">
        <div className="flex h-8 items-center gap-2 border-b border-border px-3 font-mono text-[10.5px] text-subtle">
          <FileCode2Icon className="size-3 text-accent-text" /> invoices.ts
        </div>
        <div className="py-2 font-mono text-[11.5px] leading-[21px]">
          {code.map((line, i) => (
            <div key={i} className="flex whitespace-pre">
              <span className="w-9 shrink-0 pr-3 text-right text-faint">{i + 1}</span>
              <span>{highlight(line)}</span>
            </div>
          ))}
        </div>
      </div>
      {/* Command palette overlay */}
      <div className="absolute left-1/2 top-[22%] w-[78%] -translate-x-1/2 overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-elevated">
        <div className="flex items-center gap-2 border-b border-border px-3.5 py-3 text-[13px]">
          <SearchIcon className="size-3.5 text-subtle" />
          <span className="text-foreground">inv</span>
          <span className="h-4 w-px animate-caret bg-accent" />
          <Kbd className="ml-auto">esc</Kbd>
        </div>
        <ul className="p-1.5 text-[12.5px]">
          {[
            { icon: FileCode2Icon, label: "lib/invoices.ts", hint: "File", active: true },
            { icon: FileCode2Icon, label: "app/invoices/page.tsx", hint: "File" },
            { icon: PanelBottomIcon, label: "Toggle terminal", hint: "⌘ J" },
            { icon: CommandIcon, label: "Theme: Midnight", hint: "Command" },
          ].map((row) => (
            <li
              key={row.label}
              className={cn("flex items-center gap-2.5 rounded-lg px-2.5 py-2", row.active ? "bg-surface-3 text-foreground" : "text-muted")}
            >
              <row.icon className={cn("size-3.5", row.active ? "text-accent-text" : "text-subtle")} />
              <span className="truncate font-mono text-[11.5px]">{row.label}</span>
              <span className="ml-auto shrink-0 text-[10.5px] text-subtle">{row.hint}</span>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

function RunVisual() {
  return (
    <Frame className="aspect-[16/11]">
      <div className="absolute bottom-2 left-2 top-2 w-[60%] rounded-2xl border border-border-strong bg-surface p-4 font-mono text-[11.5px] leading-6 shadow-elevated">
        <div className="mb-2 text-subtle">terminal</div>
        <div className="text-foreground"><span className="text-accent-text">❯</span> npm test</div>
        <div className="text-danger">✗ invoices › sorts by due date</div>
        <div className="text-subtle">  expected Mar 2, got Mar 9</div>
        <div className="text-accent-text">→ agent: fixing comparison order</div>
        <div className="text-foreground"><span className="text-accent-text">❯</span> npm test</div>
        <div className="text-success">✓ 18 passed</div>
        <div className="text-foreground"><span className="text-accent-text">❯</span> npm run dev</div>
        <div className="text-subtle">ready on :3000</div>
      </div>
      <div className="absolute bottom-0 right-0 top-10 w-[46%] overflow-hidden rounded-2xl border border-border-strong bg-surface-2 shadow-elevated">
        <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
          <GlobeIcon className="size-3 text-subtle" />
          <span className="truncate rounded bg-background/60 px-1.5 font-mono text-[10px] text-subtle">localhost:3000</span>
          <RefreshCwIcon className="ml-auto size-3 text-subtle" />
        </div>
        <div className="flex flex-col gap-2.5 p-4">
          <span className="h-2.5 w-1/2 rounded-full bg-foreground/80" />
          {[["INV-204", "Mar 2"], ["INV-198", "Mar 5"], ["INV-211", "Mar 9"]].map(([id, due]) => (
            <div key={id} className="flex items-center justify-between rounded-lg border border-border px-2.5 py-2 font-mono text-[10.5px]">
              <span className="text-muted">{id}</span>
              <span className="text-subtle">{due}</span>
            </div>
          ))}
          <span className="mt-1 h-6 w-2/5 rounded-lg bg-accent" />
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Rows                                                                */
/* ------------------------------------------------------------------ */

const rows = [
  {
    id: "product",
    eyebrow: "Editor",
    title: "Fast, familiar and quiet.",
    body: "Everything you expect from a modern editor, tabs, split panels, search and a command palette, tuned so your code stays the loudest thing on screen.",
    points: ["Command palette for files and actions", "Panels you can resize and rearrange", "Highlighting for the languages you ship"],
    visual: <EditorVisual />,
  },
  {
    id: "run",
    eyebrow: "Run",
    title: "Run it, test it, see it, in one place.",
    body: "A terminal and a live preview sit beside your code. The agent reads the same output you do, so it fixes the failing test instead of guessing.",
    points: ["Integrated terminal", "Live preview of your app", "Test output the agent can act on"],
    visual: <RunVisual />,
  },
];

export function FeatureRows() {
  return (
    <section className="relative pb-12 pt-4 sm:pb-20 sm:pt-6">
      <Container className="flex flex-col gap-24 sm:gap-32">
        {rows.map((row, i) => (
          <div key={row.id} id={row.id} className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
            <Reveal className={cn("flex flex-col gap-5", i % 2 === 1 && "lg:order-2")}>
              <Eyebrow>{row.eyebrow}</Eyebrow>
              <h2 className="text-title text-gradient text-4xl sm:text-5xl">{row.title}</h2>
              <p className="max-w-lg text-pretty text-base leading-relaxed text-muted sm:text-lg">{row.body}</p>
              <ul className="mt-2 flex flex-col gap-3">
                {row.points.map((point) => (
                  <li key={point} className="flex items-center gap-3 text-[15px] text-foreground">
                    <span className="flex size-5 items-center justify-center rounded-full bg-accent-soft">
                      <CheckIcon className="size-3 text-accent-text" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1} className={cn(i % 2 === 1 && "lg:order-1")}>
              {row.visual}
            </Reveal>
          </div>
        ))}
      </Container>
    </section>
  );
}
