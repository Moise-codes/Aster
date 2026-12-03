"use client";

import { FilesIcon, GitBranchIcon, KeyboardIcon, PanelLeftIcon, PanelRightIcon, SearchIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState, type CSSProperties } from "react";

import { Reveal } from "@/components/effects/reveal";
import { Container, SectionHeading } from "@/components/ui/section";
import { highlight } from "@/features/marketing/lib/highlight";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/**
 * Editor themes ship as token maps, the same variables the whole product uses.
 * Swapping a theme is swapping variables; no component knows its colors.
 */
const themes = [
  {
    id: "dark",
    name: "Dark",
    note: "Default",
    vars: {
      "--surface": "oklch(0.16 0.005 80)", "--surface-2": "oklch(0.19 0.006 80)", "--background": "oklch(0.13 0.004 80)",
      "--foreground": "oklch(0.97 0.004 85)", "--muted": "oklch(0.72 0.008 85)", "--subtle": "oklch(0.54 0.008 85)", "--faint": "oklch(0.38 0.008 85)",
      "--border": "oklch(1 0 0 / 0.075)", "--accent": "oklch(0.84 0.155 84)", "--accent-soft": "oklch(0.84 0.155 84 / 0.12)",
      "--code-keyword": "oklch(0.84 0.155 84)", "--code-string": "oklch(0.8 0.1 140)", "--code-fn": "oklch(0.86 0.06 240)",
      "--code-type": "oklch(0.82 0.09 60)", "--code-comment": "oklch(0.52 0.01 85)", "--code-punct": "oklch(0.68 0.01 85)", "--code-plain": "oklch(0.9 0.006 85)",
    },
  },
  {
    id: "light",
    name: "Light",
    note: "Daylight",
    vars: {
      "--surface": "oklch(1 0 0)", "--surface-2": "oklch(0.965 0.005 85)", "--background": "oklch(0.985 0.004 85)",
      "--foreground": "oklch(0.2 0.01 80)", "--muted": "oklch(0.44 0.01 80)", "--subtle": "oklch(0.56 0.01 80)", "--faint": "oklch(0.72 0.008 80)",
      "--border": "oklch(0.2 0.01 80 / 0.09)", "--accent": "oklch(0.82 0.16 82)", "--accent-soft": "oklch(0.82 0.16 82 / 0.18)",
      "--code-keyword": "oklch(0.55 0.13 65)", "--code-string": "oklch(0.5 0.11 145)", "--code-fn": "oklch(0.48 0.11 250)",
      "--code-type": "oklch(0.52 0.12 45)", "--code-comment": "oklch(0.6 0.01 80)", "--code-punct": "oklch(0.45 0.01 80)", "--code-plain": "oklch(0.25 0.01 80)",
    },
  },
  {
    id: "midnight",
    name: "Midnight",
    note: "Cool night",
    vars: {
      "--surface": "oklch(0.18 0.02 250)", "--surface-2": "oklch(0.21 0.022 250)", "--background": "oklch(0.15 0.018 250)",
      "--foreground": "oklch(0.95 0.01 240)", "--muted": "oklch(0.72 0.02 240)", "--subtle": "oklch(0.55 0.02 240)", "--faint": "oklch(0.4 0.02 240)",
      "--border": "oklch(1 0 0 / 0.08)", "--accent": "oklch(0.84 0.155 84)", "--accent-soft": "oklch(0.84 0.155 84 / 0.12)",
      "--code-keyword": "oklch(0.8 0.12 300)", "--code-string": "oklch(0.82 0.1 170)", "--code-fn": "oklch(0.84 0.1 230)",
      "--code-type": "oklch(0.84 0.155 84)", "--code-comment": "oklch(0.52 0.02 240)", "--code-punct": "oklch(0.68 0.02 240)", "--code-plain": "oklch(0.9 0.01 240)",
    },
  },
  {
    id: "contrast",
    name: "High Contrast",
    note: "Maximum legibility",
    vars: {
      "--surface": "oklch(0.08 0 0)", "--surface-2": "oklch(0.12 0 0)", "--background": "oklch(0.05 0 0)",
      "--foreground": "oklch(1 0 0)", "--muted": "oklch(0.85 0 0)", "--subtle": "oklch(0.7 0 0)", "--faint": "oklch(0.5 0 0)",
      "--border": "oklch(1 0 0 / 0.22)", "--accent": "oklch(0.68 0.16 40)", "--accent-soft": "oklch(0.68 0.16 40 / 0.2)",
      "--code-keyword": "oklch(0.75 0.16 40)", "--code-string": "oklch(0.95 0 0)", "--code-fn": "oklch(0.88 0.1 85)",
      "--code-type": "oklch(0.75 0.16 40)", "--code-comment": "oklch(0.6 0 0)", "--code-punct": "oklch(0.8 0 0)", "--code-plain": "oklch(1 0 0)",
    },
  },
] as const;

const keymaps = ["VS Code", "Vim"] as const;

const code = [
  'import { useQuery } from "@/lib/data";',
  "",
  "export function Dashboard({ teamId }: Props) {",
  '  const { data } = useQuery("projects", { teamId });',
  "  // Newest work first",
  "  return <ProjectGrid items={data} sort=\"recent\" />;",
  "}",
];

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  render,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  render?: (value: T) => React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-eyebrow text-subtle">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] transition-colors",
              value === option
                ? "border-accent-line bg-accent-soft text-foreground"
                : "border-border text-muted hover:border-border-strong hover:text-foreground",
            )}
          >
            {render ? render(option) : option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CustomizeSection() {
  const [themeId, setThemeId] = useState<(typeof themes)[number]["id"]>("dark");
  const [sidebar, setSidebar] = useState<"Left" | "Right">("Left");
  const [agent, setAgent] = useState<"Docked" | "Hidden">("Docked");
  const [fontSize, setFontSize] = useState(13);
  const [keymap, setKeymap] = useState<(typeof keymaps)[number]>("VS Code");

  const theme = themes.find((t) => t.id === themeId) ?? themes[0];

  return (
    <section id="customize" className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28">
      <Container className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="Make it yours"
            title={<>Make it look and feel <em>like yours.</em></>}
            description="Themes, layouts, fonts and keymaps you can change in seconds and carry everywhere. Try it, this preview is live."
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 sm:gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <Reveal className="flex min-w-0 flex-col gap-6 rounded-3xl border border-border bg-surface/80 p-4 backdrop-blur sm:gap-7 sm:p-6">
            <div className="flex flex-col gap-2.5">
              <span className="text-eyebrow text-subtle">Theme</span>
              <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-2">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={themeId === t.id}
                    onClick={() => setThemeId(t.id)}
                    className={cn(
                      "flex min-w-0 flex-col gap-2 rounded-2xl border p-2.5 text-left transition-colors",
                      themeId === t.id ? "border-accent-line bg-accent-soft" : "border-border hover:border-border-strong",
                    )}
                  >
                    <span
                      className="flex h-10 items-end gap-1 rounded-lg p-1.5"
                      style={{ background: t.vars["--background"] }}
                    >
                      {(["--code-keyword", "--code-string", "--code-fn", "--accent"] as const).map((v) => (
                        <span key={v} className="h-full flex-1 rounded-sm" style={{ background: t.vars[v] }} />
                      ))}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-[13px] text-foreground">{t.name}</span>
                      <span className="truncate text-[11px] text-subtle">{t.note}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <Segmented
              label="Sidebar"
              value={sidebar}
              options={["Left", "Right"] as const}
              onChange={setSidebar}
              render={(v) => (
                <>
                  {v === "Left" ? <PanelLeftIcon className="size-3.5" /> : <PanelRightIcon className="size-3.5" />}
                  {v}
                </>
              )}
            />
            <Segmented label="Agent panel" value={agent} options={["Docked", "Hidden"] as const} onChange={setAgent} />

            <div className="flex flex-col gap-2.5">
              <label htmlFor="font-size" className="text-eyebrow flex justify-between text-subtle">
                Font size <span className="text-foreground">{fontSize}px</span>
              </label>
              <input
                id="font-size"
                type="range"
                min={11}
                max={16}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>

            <Segmented label="Keymap" value={keymap} options={keymaps} onChange={setKeymap} />
          </Reveal>

          <Reveal delay={0.1} className="min-w-0">
            <div
              className="overflow-hidden rounded-3xl border border-border-strong shadow-elevated transition-colors duration-500"
              style={{ ...(theme.vars as unknown as CSSProperties), background: "var(--surface)", color: "var(--foreground)" }}
            >
              <div className="flex h-9 items-center gap-1.5 border-b border-[var(--border)] px-3" style={{ background: "var(--surface-2)" }}>
                <span className="size-2.5 rounded-full bg-[var(--border)]" />
                <span className="size-2.5 rounded-full bg-[var(--border)]" />
                <span className="size-2.5 rounded-full bg-[var(--border)]" />
                <span className="ml-3 truncate font-mono text-[11px] text-[var(--subtle)]">dashboard.tsx, atelier</span>
              </div>
              <motion.div layout className={cn("flex h-[300px] sm:h-[380px]", sidebar === "Right" && "flex-row-reverse")}>
                <motion.div
                  layout
                  className={cn(
                    "flex w-10 shrink-0 flex-col items-center gap-4 border-[var(--border)] py-3 text-[var(--subtle)]",
                    sidebar === "Left" ? "border-r" : "border-l",
                  )}
                  style={{ background: "var(--surface-2)" }}
                >
                  <FilesIcon className="size-4 text-[var(--foreground)]" />
                  <SearchIcon className="size-4" />
                  <GitBranchIcon className="size-4" />
                  <LogoMark className="size-4" />
                </motion.div>
                <motion.div
                  layout
                  className={cn(
                    "hidden w-40 shrink-0 flex-col gap-1 border-[var(--border)] p-3 font-mono text-[11px] text-[var(--muted)] sm:flex",
                    sidebar === "Left" ? "border-r" : "border-l",
                  )}
                >
                  {["app/", "  dashboard.tsx", "  layout.tsx", "lib/", "  data.ts"].map((f) => (
                    <span
                      key={f}
                      className={cn("whitespace-pre rounded px-1", f.includes("dashboard") && "bg-[var(--accent-soft)] text-[var(--foreground)]")}
                    >
                      {f}
                    </span>
                  ))}
                </motion.div>
                <motion.div layout className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden p-3 font-mono [scrollbar-width:thin] sm:p-4" style={{ fontSize, lineHeight: 1.75 }}>
                  {code.map((line, i) => (
                    <div key={i} className="flex w-max whitespace-pre">
                      <span className="w-7 shrink-0 select-none text-[var(--faint)]">{i + 1}</span>
                      <span>{highlight(line)}</span>
                    </div>
                  ))}
                </motion.div>
                {agent === "Docked" && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 200 }}
                    className={cn(
                      "hidden shrink-0 flex-col gap-2 overflow-hidden border-[var(--border)] p-3 text-[11.5px] md:flex",
                      sidebar === "Left" ? "border-l" : "border-r",
                    )}
                    style={{ background: "var(--surface-2)" }}
                  >
                    <span className="flex items-center gap-1.5 text-[var(--foreground)]">
                      <LogoMark className="size-3.5" /> Agent
                    </span>
                    <span className="rounded-xl bg-[var(--accent-soft)] p-2 leading-relaxed text-[var(--muted)]">
                      Add an empty state when a team has no projects?
                    </span>
                  </motion.div>
                )}
              </motion.div>
              <div
                className="flex h-7 items-center gap-3 overflow-hidden whitespace-nowrap border-t border-[var(--border)] px-3 font-mono text-[10.5px] text-[var(--subtle)]"
                style={{ background: "var(--surface-2)" }}
              >
                <span className="flex items-center gap-1">
                  <KeyboardIcon className="size-3" /> {keymap}
                </span>
                <span>{theme.name}</span>
                <span className="ml-auto">
                  {fontSize}px<span className="hidden sm:inline"> · UTF-8 · TSX</span>
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
