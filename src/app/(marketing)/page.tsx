import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CodeXmlIcon,
  CommandIcon,
  FileDiffIcon,
  FolderTreeIcon,
  GitBranchIcon,
  MonitorSmartphoneIcon,
} from "lucide-react";

import { AsterMark } from "@/components/brand";
import { Button } from "@/components/ui/button";

import { ClosingCta } from "@/features/marketing/components/closing-cta";
import { Faq } from "@/features/marketing/components/faq";
import { HeroGlobe } from "@/features/marketing/components/hero-globe";
import { HeroStage } from "@/features/marketing/components/hero-stage";
import { Integrations } from "@/features/marketing/components/integrations";
import {
  AgentConsole,
  BranchDemo,
  TerminalDemo,
} from "@/features/marketing/components/interactive-demos";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/features/marketing/components/reveal";
import { ShowcaseTabs } from "@/features/marketing/components/showcase-tabs";
import { TypewriterWord } from "@/features/marketing/components/typewriter-word";
import { defaultFaqs } from "@/features/marketing/data/faqs";

const coreLoop = [
  {
    title: "Agent mode",
    body: "Describe a change in a conversation. Aster can read, create and edit project files, which you can inspect in the workspace.",
    demo: <AgentConsole />,
  },
  {
    title: "A real dev environment",
    body: "Run a project in the browser with a terminal and preview beside your files.",
    demo: <TerminalDemo />,
  },
  {
    title: "Ship to your stack",
    body: "Import a repository from GitHub, work in the studio, then export project changes back to GitHub.",
    demo: <BranchDemo />,
  },
];

const gridFeatures = [
  {
    icon: CommandIcon,
    visual: "shortcut",
    title: "Quick edits",
    body: "Open the editor command menu to make a focused change to selected code.",
  },
  {
    icon: FolderTreeIcon,
    visual: "context",
    title: "Project context",
    body: "The agent can read project files before it suggests or makes edits.",
  },
  {
    icon: MonitorSmartphoneIcon,
    visual: "preview",
    title: "Live preview",
    body: "Open a running project beside the editor while you work.",
  },
  {
    icon: FileDiffIcon,
    visual: "changes",
    title: "File operations",
    body: "Create, update, rename and organize project files through a conversation.",
  },
  {
    icon: GitBranchIcon,
    visual: "git",
    title: "GitHub import and export",
    body: "Bring a repository into Aster, then export project changes to GitHub.",
  },
  {
    icon: CodeXmlIcon,
    visual: "languages",
    title: "Editor languages",
    body: "Work with TypeScript, JavaScript, Python, HTML, CSS, JSON and Markdown.",
  },
] as const;

type FeatureVisualKind =
  | "shortcut"
  | "context"
  | "preview"
  | "changes"
  | "git"
  | "languages";

const FeatureVisual = ({ kind }: { kind: FeatureVisualKind }) => {
  const frame =
    "relative flex h-[104px] items-center overflow-hidden rounded-xl border border-border/70 bg-secondary/35 px-4";

  switch (kind) {
    case "shortcut":
      return (
        <div className={frame}>
          <div aria-hidden="true" className="absolute inset-0 bg-grid opacity-40" />
          <div className="relative flex w-full items-center justify-center gap-2">
            <kbd className="flex size-10 items-center justify-center rounded-lg border border-border bg-card font-code text-base text-foreground/75 shadow-sm">⌘</kbd>
            <kbd className="flex size-10 items-center justify-center rounded-lg border border-border bg-card font-code text-base text-foreground/75 shadow-sm">K</kbd>
            <span className="ml-1 rounded-full border border-mint/20 bg-mint/[0.08] px-2.5 py-1 font-code text-[11px] text-mint">EDIT</span>
          </div>
        </div>
      );
    case "context":
      return (
        <div className={frame + " items-start py-3"}>
          <div aria-hidden="true" className="absolute inset-0 bg-grid opacity-30" />
          <div className="relative w-full space-y-1.5 font-code text-[11px]">
            <p className="flex items-center gap-2 text-sky"><FolderTreeIcon className="size-3" /> src</p>
            <p className="ml-4 flex items-center gap-2 text-foreground/55"><CodeXmlIcon className="size-3 text-mint/80" /> app.tsx<span className="ml-auto text-mint/70">context</span></p>
            <p className="ml-4 flex items-center gap-2 text-foreground/45"><CodeXmlIcon className="size-3 text-amber/80" /> theme.ts</p>
          </div>
        </div>
      );
    case "preview":
      return (
        <div className={frame + " justify-center"}>
          <div className="w-[78%] overflow-hidden rounded-lg border border-border bg-background shadow-lg">
            <div className="flex h-5 items-center gap-1 border-b border-border px-2">
              <span className="size-1 rounded-full bg-foreground/20" />
              <span className="size-1 rounded-full bg-foreground/20" />
              <span className="ml-2 h-1.5 w-16 rounded-full bg-secondary" />
            </div>
            <div className="flex h-[48px] items-center gap-2 px-3">
              <div className="h-7 w-1/2 rounded-md bg-gradient-to-br from-mint/30 to-sky/15" />
              <div className="flex-1 space-y-1.5">
                <span className="block h-1 w-full rounded bg-foreground/15" />
                <span className="block h-1 w-2/3 rounded bg-foreground/10" />
                <span className="block h-2 w-8 rounded-full bg-mint/60" />
              </div>
            </div>
          </div>
          <span className="absolute bottom-2 right-3 rounded-full border border-mint/20 bg-background/90 px-2 py-0.5 font-code text-[10px] text-mint">LIVE</span>
        </div>
      );
    case "changes":
      return (
        <div className={frame}>
          <div className="w-full space-y-2 font-code text-[11px]">
            {[
              { name: "page.tsx", count: "+12", color: "text-mint" },
              { name: "layout.tsx", count: "+4 −2", color: "text-sky" },
              { name: "theme.ts", count: "+8", color: "text-amber" },
            ].map((file) => (
              <div key={file.name} className="flex items-center gap-2">
                <FileDiffIcon className="size-3 text-muted-foreground/70" />
                <span className="text-foreground/60">{file.name}</span>
                <span className={"ml-auto " + file.color}>{file.count}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case "git":
      return (
        <div className={frame + " justify-center"}>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground/65"><GitBranchIcon className="size-4" /></span>
            <span className="h-px w-8 bg-gradient-to-r from-mint/70 to-sky/70" />
            <span className="rounded-full border border-border bg-card px-2.5 py-1 font-code text-[11px] text-foreground/65">origin/main</span>
          </div>
        </div>
      );
    case "languages":
      return (
        <div className={frame}>
          <div className="w-full rounded-lg border border-border bg-background/80 p-3 font-code text-[11px] leading-relaxed">
            <p><span className="text-sky">const</span> <span className="text-mint">app</span> = build(</p>
            <p className="pl-3 text-foreground/55"><span className="text-amber">typeSafe</span>: true</p>
            <p className="text-muted-foreground/60">TypeScript · CSS · HTML</p>
          </div>
        </div>
      );
  }
};

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
    <span aria-hidden="true" className="h-px w-6 bg-mint/50" />
    {children}
  </p>
);

const MarketingPage = () => {
  return (
    <div className="overflow-x-clip">
      {/* ============================== HERO ============================== */}
      <section className="relative isolate overflow-hidden pt-28 sm:pt-36">
        <div aria-hidden="true" className="hero-halo absolute inset-x-0 top-0 -z-10 h-[860px]" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[660px] bg-grid opacity-40 [mask-image:radial-gradient(ellipse_55%_60%_at_50%_0%,black,transparent)]"
        />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <div className="relative z-10 max-w-2xl">
            <Reveal y={14}>
              <Link
                href="/changelog"
                aria-label="Read the Aster workspace release notes"
                className="group inline-flex items-center gap-2.5 rounded-full border border-border/80 bg-card/75 py-1.5 pl-1.5 pr-3 text-[12px] text-muted-foreground shadow-sm backdrop-blur transition-[background-color,border-color,box-shadow,color,transform] duration-200 hover:-translate-y-0.5 hover:border-mint/35 hover:bg-card hover:text-foreground hover:shadow-md"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-mint/10 text-mint">
                  <AsterMark className="size-3.5" accent="currentColor" />
                </span>
                <span className="font-code text-[10px] text-mint">v1.2.0</span>
                <span aria-hidden="true" className="h-3.5 w-px bg-border" />
                <span className="font-medium text-foreground/85">Workspace updates</span>
                <ArrowUpRightIcon className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>

            <Reveal delay={0.06}>
              <h1 className="mt-7 font-display text-[clamp(2.2rem,3.8vw,3.2rem)] font-medium leading-[1.04] tracking-[-0.04em]">
                The AI code studio{" "}
                <br className="hidden sm:block" />
                that turns ideas into{" "}
                <TypewriterWord />
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-5 max-w-lg text-[13px] font-normal leading-[1.7] text-pretty text-muted-foreground sm:text-sm">
                Aster brings your project files, editor, terminal and preview
                into one browser workspace. Use the agent to read and change
                files, then keep working in the editor.
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  className="h-10 w-full rounded-full bg-foreground px-5 text-[13px] font-normal text-background hover:bg-foreground/85 sm:w-auto"
                >
                  <Link href="/dashboard">
                    Open the IDE
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>
              </div>
            </Reveal>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
            <div className="relative aspect-square w-full">
              <HeroGlobe className="absolute inset-0" />
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <HeroStage />
        </div>
      </section>

      {/* ============================== CORE LOOP ============================== */}
      <section className="relative py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <SectionLabel>The core loop</SectionLabel>
              <h2 className="mt-4 max-w-xl font-display text-[clamp(1.55rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.03em]">
                Edit a file. Run a preview. Review the result.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Edit project files, use a terminal, check the preview and ask the
              agent about your code from the same workspace.
            </p>
          </Reveal>

          <StaggerGroup className="mt-12 grid gap-4 lg:grid-cols-3">
            {coreLoop.map((feature, index) => (
              <StaggerItem
                key={feature.title}
                className="group flex flex-col rounded-3xl border border-border bg-card p-5 transition-colors hover:border-foreground/20"
              >
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-display text-[15px] font-medium tracking-tight">
                    {feature.title}
                  </h3>
                  <span className="font-code text-[10px] text-muted-foreground/50">
                    0{index + 1}
                  </span>
                </div>
                <p className="mt-2 px-1 text-[14px] font-normal leading-relaxed text-muted-foreground">
                  {feature.body}
                </p>
                <div className="mt-5">{feature.demo}</div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <Reveal delay={0.1} className="mt-4 flex justify-center">
            <p className="flex items-center gap-2 text-[11px] text-muted-foreground/70">
              <AsterMark className="size-3 text-mint/60" />
              Interactive examples. Select a task to see a sample sequence.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ============================== SHOWCASE ============================== */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <SectionLabel>Inside the studio</SectionLabel>
              <h2 className="mt-4 max-w-xl font-display text-[clamp(1.55rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.03em]">
                Editor, agent, preview.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Switch between the views to explore an illustrative product
              preview.
            </p>
          </Reveal>

          <Reveal>
            <ShowcaseTabs />
          </Reveal>
        </div>
      </section>

      {/* ============================== FEATURE GRID ============================== */}
      <section className="relative py-24 sm:py-28">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-dots opacity-30 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)]"
        />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <SectionLabel>Project tools</SectionLabel>
            <h2 className="mt-4 font-display text-[clamp(1.55rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.03em]">
              Editor, agent and preview in one workspace.
            </h2>
          </Reveal>

          <StaggerGroup className="mt-12 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {gridFeatures.map((feature) => (
              <StaggerItem
                key={feature.title}
                className="group rounded-3xl border border-border bg-card p-3 transition-[border-color,transform,background-color] duration-300 hover:-translate-y-1 hover:border-mint/30 hover:bg-card/90 sm:p-4"
              >
                <FeatureVisual kind={feature.visual} />
                <div className="mt-4 flex items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/60 text-foreground/75 transition-colors group-hover:border-mint/20 group-hover:text-mint">
                    <feature.icon className="size-4" />
                  </span>
                  <h3 className="text-[13.5px] font-medium tracking-tight">
                    {feature.title}
                  </h3>
                </div>
                <p className="mt-2.5 min-h-[3.5rem] text-[14px] font-normal leading-relaxed text-muted-foreground">
                  {feature.body}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ============================== INTEGRATIONS ============================== */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <SectionLabel>Works with your stack</SectionLabel>
              <h2 className="mt-4 max-w-md font-display text-[clamp(1.5rem,2.8vw,2.2rem)] font-medium leading-[1.12] tracking-[-0.03em]">
                Bring an existing project into Aster.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Import a repository to work with its existing files, then export
              the project back to GitHub when you are ready.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <Integrations />
          </Reveal>
        </div>
      </section>

      {/* ============================== FAQ ============================== */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="mt-4 max-w-xs font-display text-[clamp(1.5rem,2.8vw,2.2rem)] font-medium leading-[1.12] tracking-[-0.03em]">
              We&apos;ve got{" "}
              <span className="font-editorial text-muted-foreground">answers.</span>
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Still curious? Write to us and a human will reply within a day.
            </p>
            <Button
              asChild
              variant="ghost"
              className="mt-5 h-9 rounded-full border border-border px-4 text-[12px] text-foreground/75 hover:bg-secondary hover:text-foreground"
            >
              <Link href="/contact">
                Talk to us
                <ArrowUpRightIcon className="size-3.5" />
              </Link>
            </Button>
          </Reveal>
          <Reveal delay={0.08}>
            <Faq items={defaultFaqs.slice(0, 5)} />
          </Reveal>
        </div>
      </section>

      {/* ============================== FINAL CTA ============================== */}
      <ClosingCta />
    </div>
  );
};

export default MarketingPage;
