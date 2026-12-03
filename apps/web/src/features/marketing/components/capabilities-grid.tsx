"use client";

import { AtSignIcon, CloudIcon, FileCode2Icon, LaptopIcon, MonitorIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { LogoMark } from "@/components/brand/logo";
import { Reveal } from "@/components/effects/reveal";
import { Container, SectionHeading } from "@/components/ui/section";
import { highlight } from "@/features/marketing/lib/highlight";
import { cn } from "@/lib/utils";

function Card({ title, body, children, className }: { title: string; body: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-surface transition-colors hover:border-border-strong", className)}>
      <div className="relative flex flex-1 items-center justify-center p-6 pb-2">{children}</div>
      <div className="p-6 pt-4">
        <h3 className="text-[17px] font-medium tracking-tight text-foreground">{title}</h3>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{body}</p>
      </div>
    </div>
  );
}

/* Keyboard: keycaps that press down and announce what they do. */
const shortcuts = [
  { keys: ["⌘", "K"], label: "Command palette" },
  { keys: ["⌘", "P"], label: "Go to any file" },
  { keys: ["⌘", "I"], label: "Ask the agent" },
  { keys: ["⌘", "J"], label: "Toggle terminal" },
];

function Keycap({ children, pressed, wide }: { children: ReactNode; pressed: boolean; wide?: boolean }) {
  return (
    <span
      className={cn(
        "flex h-14 items-center justify-center rounded-xl border font-mono text-lg transition-all duration-150 sm:h-16 sm:text-xl",
        wide ? "w-16 sm:w-20" : "w-14 sm:w-16",
        pressed
          ? "translate-y-[3px] border-accent-line bg-accent-soft text-accent-text shadow-[0_1px_0_0_var(--accent-line)]"
          : "border-border-strong bg-surface-2 text-foreground shadow-[0_4px_0_0_var(--border-strong),inset_0_1px_0_0_oklch(1_0_0/0.06)]",
      )}
    >
      {children}
    </span>
  );
}

function KeyboardVisual() {
  const [active, setActive] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-5">
        {shortcuts.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            aria-label={`${s.keys.join(" ")}: ${s.label}`}
            className="flex gap-1.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Keycap pressed={active === i} wide>{s.keys[0]}</Keycap>
            <Keycap pressed={active === i}>{s.keys[1]}</Keycap>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="flex items-center gap-2 rounded-full border border-border bg-background/60 px-4 py-1.5 text-[13px] text-muted">
        <span className="size-1.5 rounded-full bg-accent" />
        {shortcuts[active].label}
      </p>
    </div>
  );
}

function ThemesVisual() {
  const swatches = [
    ["oklch(0.13 0.004 80)", "oklch(0.84 0.155 84)"],
    ["oklch(0.985 0.004 85)", "oklch(0.55 0.13 70)"],
    ["oklch(0.15 0.018 250)", "oklch(0.8 0.12 300)"],
    ["oklch(0.05 0 0)", "oklch(0.68 0.16 40)"],
  ];
  return (
    <div className="flex -space-x-4 py-6">
      {swatches.map(([bg, fg], i) => (
        <span
          key={i}
          className="flex size-16 items-center justify-center rounded-full border border-border-strong shadow-elevated transition-transform duration-300 group-hover:translate-x-[calc(var(--i)*6px)]"
          style={{ background: bg, ["--i" as string]: i - 1.5 }}
        >
          <span className="size-5 rounded-full" style={{ background: fg }} />
        </span>
      ))}
    </div>
  );
}

function InlineEditVisual() {
  return (
    <div className="w-full rounded-2xl border border-border bg-background/60 p-3.5 font-mono text-[11.5px] leading-[20px]">
      <div className="mb-2 flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 font-sans text-[12px] text-foreground">
        <LogoMark className="size-4" />
        sort newest first
      </div>
      <div className="whitespace-pre bg-danger/[0.08] opacity-60">{highlight("  .orderBy(\"name\")")}</div>
      <div className="whitespace-pre bg-success/[0.08]">{highlight("  .orderBy(\"createdAt\", \"desc\")")}</div>
    </div>
  );
}

function ContextVisual() {
  const chips = ["checkout.ts", "payments/", "retry.ts", "README.md", "schema.prisma"];
  return (
    <div className="flex max-w-[260px] flex-wrap justify-center gap-1.5 py-4">
      {chips.map((c, i) => (
        <span
          key={c}
          className={cn(
            "inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[11.5px] transition-colors",
            i < 2 ? "border-accent-line bg-accent-soft text-accent-text" : "border-border text-subtle group-hover:text-muted",
          )}
        >
          {i < 2 ? <AtSignIcon className="size-3" /> : <FileCode2Icon className="size-3" />}
          {c}
        </span>
      ))}
    </div>
  );
}

function DevicesVisual() {
  return (
    <div className="flex items-center gap-3 py-6">
      <span className="flex size-14 items-center justify-center rounded-2xl border border-border-strong bg-surface-2 text-muted">
        <LaptopIcon className="size-6" />
      </span>
      <span className="h-px w-8 bg-gradient-to-r from-transparent via-accent to-transparent" />
      <span className="flex size-14 items-center justify-center rounded-2xl border border-accent-line bg-accent-soft text-accent-text">
        <CloudIcon className="size-6" />
      </span>
      <span className="h-px w-8 bg-gradient-to-r from-transparent via-accent to-transparent" />
      <span className="flex size-14 items-center justify-center rounded-2xl border border-border-strong bg-surface-2 text-muted">
        <MonitorIcon className="size-6" />
      </span>
    </div>
  );
}

export function CapabilitiesGrid() {
  return (
    <section id="product" className="scroll-mt-20 py-20 sm:py-28">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Capabilities" title={<>The little things, <em>done right.</em></>} />
        </Reveal>
        <Reveal variant="stagger" className="mt-14 grid gap-4 [--stagger-step:90ms] md:grid-cols-6">
          <Card
            className="md:col-span-4"
            title="Built for the keyboard"
            body="Every file and action is a shortcut away, using the bindings your hands already know."
          >
            <KeyboardVisual />
          </Card>
          <Card className="md:col-span-2" title="Four themes, one palette" body="Dark, Light, Midnight and High Contrast, or tune fonts and layout.">
            <ThemesVisual />
          </Card>
          <Card className="md:col-span-2" title="Edit in place" body="Select code, press ⌘L, describe the change, and review the diff before you keep it.">
            <InlineEditVisual />
          </Card>
          <Card className="md:col-span-2" title="Context on demand" body="Mention files with @ so answers come from your actual code.">
            <ContextVisual />
          </Card>
          <Card className="md:col-span-2" title="Browser and desktop" body="Start in any modern browser. The desktop app opens the same projects.">
            <DevicesVisual />
          </Card>
        </Reveal>
      </Container>
    </section>
  );
}
