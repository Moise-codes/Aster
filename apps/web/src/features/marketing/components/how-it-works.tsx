"use client";

import { AtSignIcon, CheckIcon, CircleCheckIcon, FileCode2Icon, LoaderIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { LogoMark } from "@/components/brand/logo";
import { Kbd } from "@/components/ui/badge";
import { Container, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/effects/reveal";
import { highlight } from "@/features/marketing/lib/highlight";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Panels: one agent window, four states                               */
/* ------------------------------------------------------------------ */

function Panel({ status, children }: { status: string; children: ReactNode }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-3xl border border-border-strong bg-surface shadow-elevated">
      <div className="flex items-center gap-2.5 border-b border-border bg-surface-2/60 px-5 py-3.5">
        <LogoMark className="size-5" />
        <span className="text-[13.5px] font-medium text-foreground">Agent</span>
        <span className="ml-auto rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[10.5px] text-accent-text">{status}</span>
      </div>
      <div className="flex min-h-[340px] flex-col gap-4 p-5">{children}</div>
    </div>
  );
}

function DescribePanel() {
  return (
    <Panel status="ready">
      <div className="mt-auto rounded-2xl border border-accent-line bg-surface-2/60 p-4 ring-4 ring-accent-soft">
        <p className="text-[15px] leading-relaxed text-foreground">
          Add a CSV export button to the invoices table. Keep the current filters applied.
          <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-caret bg-accent" />
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {["invoices/table.tsx", "lib/invoices.ts"].map((f) => (
            <span key={f} className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent-text">
              <AtSignIcon className="size-3" />
              {f}
            </span>
          ))}
          <span className="ml-auto flex items-center gap-1 text-[11px] text-subtle">
            <Kbd>↵</Kbd> to send
          </span>
        </div>
      </div>
    </Panel>
  );
}

function PlanPanel() {
  const steps = [
    ["Read the table, its filters and the invoices query", "done"],
    ["Add toCsv() next to the existing formatters", "done"],
    ["Add an Export button to the table toolbar", "active"],
    ["Test that filters carry into the export", "todo"],
  ] as const;
  return (
    <Panel status="planning">
      <p className="rounded-2xl rounded-br-md bg-surface-3 px-4 py-3 text-[13.5px] text-foreground">
        Add a CSV export button to the invoices table…
      </p>
      <ol className="flex flex-col gap-2">
        {steps.map(([label, state], i) => (
          <li
            key={label}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-[13px]",
              state === "active" ? "border-accent-line bg-accent-soft text-foreground" : "border-border bg-surface-2/40 text-muted",
              state === "todo" && "opacity-50",
            )}
          >
            <span className="font-mono text-[11px] text-subtle">0{i + 1}</span>
            {label}
            <span className="ml-auto">
              {state === "done" ? (
                <CheckIcon className="size-4 text-success" />
              ) : state === "active" ? (
                <LoaderIcon className="size-4 animate-spin text-accent-text" />
              ) : null}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function ReviewPanel() {
  const diff: [string, string][] = [
    [" ", "<TableToolbar>"],
    [" ", "  <FilterMenu filters={filters} />"],
    ["+", "  <Button onClick={() => download(toCsv(rows))}>"],
    ["+", "    Export CSV"],
    ["+", "  </Button>"],
    [" ", "</TableToolbar>"],
  ];
  return (
    <Panel status="review">
      <div className="flex flex-wrap gap-1.5">
        {[["table.tsx", "+3"], ["invoices.ts", "+14"], ["csv.test.ts", "+22"]].map(([f, n], i) => (
          <span
            key={f}
            className={cn(
              "flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px]",
              i === 0 ? "border-accent-line bg-accent-soft text-foreground" : "border-border text-subtle",
            )}
          >
            <FileCode2Icon className="size-3" /> {f} <span className="text-success">{n}</span>
          </span>
        ))}
      </div>
      <div className="rounded-xl border border-border bg-background/70 py-2 font-mono text-[12px] leading-[22px]">
        {diff.map(([k, t], i) => (
          <div key={i} className={cn("flex min-w-0 whitespace-pre pr-3", k === "+" && "bg-success/[0.08]")}>
            <span className={cn("w-7 shrink-0 text-center", k === "+" ? "text-success" : "text-faint")}>{k === "+" ? "+" : ""}</span>
            <span className="truncate">{highlight(t)}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2">
        <span className="flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-[12px] font-medium text-accent-foreground">
          <CheckIcon className="size-3.5" /> Keep all
        </span>
        <span className="rounded-full border border-border-strong px-3.5 py-1.5 text-[12px] text-muted">Review each file</span>
      </div>
    </Panel>
  );
}

function VerifyPanel() {
  return (
    <Panel status="done">
      <div className="rounded-xl border border-border bg-background/70 p-4 font-mono text-[12px] leading-6">
        <div className="text-foreground"><span className="text-accent-text">❯</span> npm test</div>
        <div className="text-subtle">✓ csv.test.ts (5)</div>
        <div className="text-subtle">✓ invoices.test.ts (12)</div>
        <div className="text-success">Tests 17 passed · 0.9s</div>
      </div>
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-surface-2/60 p-4">
        <CircleCheckIcon className="mt-0.5 size-5 shrink-0 text-success" />
        <p className="text-[13.5px] leading-relaxed text-muted">
          <span className="text-foreground">CSV export is ready.</span> It respects the active filters and streams large tables
          instead of loading them into memory. 3 files changed.
        </p>
      </div>
    </Panel>
  );
}

const steps = [
  {
    label: "Describe",
    title: "Say what you want, in plain words.",
    body: "Point at files with @, or let the agent find them. No special syntax and no prompt engineering.",
    panel: <DescribePanel />,
  },
  {
    label: "Plan",
    title: "It reads first, then proposes a plan.",
    body: "Before touching your code, the agent shows you the steps it intends to take. Edit them, or let it go.",
    panel: <PlanPanel />,
  },
  {
    label: "Review",
    title: "Every change arrives as a diff.",
    body: "Changes are grouped by file and explained. Keep everything, keep some, or send it back with a note.",
    panel: <ReviewPanel />,
  },
  {
    label: "Verify",
    title: "It proves the work before calling it done.",
    body: "The agent runs your tests in the terminal, fixes what fails, and tells you exactly what changed.",
    panel: <VerifyPanel />,
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="agent" className="relative scroll-mt-24 pb-8 pt-20 sm:pt-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            title={<>Ask in plain words. <em>Review</em> before anything changes.</>}
            description="Here is what happens after you hit enter."
          />
        </Reveal>

        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-20 [&>*]:min-w-0">
          {/* Pinned panel (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-28">
              <div className="relative">
                <div aria-hidden="true" className="absolute -inset-10 rounded-full bg-accent/10 blur-3xl" />
                <div className="relative grid">
                  {steps.map((step, i) => (
                    <div
                      key={step.label}
                      aria-hidden={active !== i}
                      className={cn(
                        "col-start-1 row-start-1 transition-[opacity,transform,filter] duration-500 ease-out",
                        active === i ? "opacity-100" : "pointer-events-none translate-y-3 scale-[0.98] opacity-0 blur-sm",
                      )}
                    >
                      {step.panel}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Steps */}
          <div className="flex flex-col">
            {steps.map((step, i) => (
              <div
                key={step.label}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                className="flex flex-col justify-center gap-4 py-10 lg:min-h-[min(58vh,520px)] lg:py-0"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full border font-mono text-[12px] transition-colors duration-500",
                      active === i ? "border-accent bg-accent text-accent-foreground" : "border-border-strong text-subtle",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className={cn("text-sm font-medium transition-colors", active === i ? "text-accent-text" : "text-subtle")}>{step.label}</span>
                </div>
                <h3
                  className={cn(
                    "text-title text-3xl transition-colors duration-500 sm:text-4xl",
                    active === i ? "text-foreground" : "text-foreground lg:text-faint",
                  )}
                >
                  {step.title}
                </h3>
                <p className={cn("max-w-md text-[16px] leading-relaxed transition-colors duration-500", active === i ? "text-muted" : "text-muted lg:text-faint")}>
                  {step.body}
                </p>
                <div className="mt-4 lg:hidden">{step.panel}</div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
