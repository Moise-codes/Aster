"use client";

import { useState } from "react";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronRightIcon,
  CommandIcon,
  GlobeIcon,
  PlusIcon,
  TerminalIcon,
} from "lucide-react";

import { AsterMark } from "@/components/brand";
import { cn } from "@/lib/utils";

import { CodeBlock } from "@/features/marketing/components/code";

const tabs = [
  {
    id: "agent",
    label: "Agent edits",
    kicker: "Work with project files",
    title: "Ask for a change in context.",
    body: "The agent can read, create and edit files in your project. You can inspect those files in the workspace.",
    bullets: [
      "Read project files",
      "Create and update files",
      "Inspect the result in the editor",
    ],
  },
  {
    id: "inline",
    label: "Quick edit",
    kicker: "Cmd+K, with a selection",
    title: "Make a focused edit in place.",
    body: "Select code, describe the change, and Aster replaces the selection with the revised code.",
    bullets: [
      "Starts from selected code",
      "Uses the surrounding file as context",
      "Continues in the same editor",
    ],
  },
  {
    id: "preview",
    label: "Live preview",
    kicker: "Browser-based runtime",
    title: "Preview your project beside its files.",
    body: "WebContainers run supported Node projects in the browser. Start the dev server from the terminal and view its preview in the studio.",
    bullets: [
      "Use a terminal in the workspace",
      "Open the running preview beside the editor",
      "Project support depends on its dependencies",
    ],
  },
] as const;

type TabId = (typeof tabs)[number]["id"];

const frame =
  "overflow-hidden rounded-xl border border-white/[0.09] bg-[#0a0c0b]";

const AgentVisual = () => (
  <div className={frame}>
    <div className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-2">
      <AsterMark className="size-3.5 text-white/80" />
      <span className="text-[10.5px] font-medium text-white/75">Aster</span>
      <span className="rounded bg-mint/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-mint/90">
        Agent
      </span>
    </div>
    <div className="space-y-2.5 p-3">
      <div className="ml-auto w-fit max-w-[88%] rounded-xl rounded-br-sm bg-white/[0.07] px-3 py-2 text-[10.5px] leading-relaxed text-white/70">
        Add a contact page and link it from the main navigation.
      </div>
      <div className="space-y-1.5">
        {[
          { file: "app/contact/page.tsx", delta: "+38", done: true },
          { file: "components/contact-form.tsx", delta: "+24", done: true },
          { file: "components/site-nav.tsx", delta: "+3 −1", done: true },
        ].map((edit, index) => (
          <div
            key={edit.file}
            className="flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1.5"
          >
            <span
              className="flex size-3.5 items-center justify-center rounded-full bg-mint/15 text-mint"
              style={{ opacity: 1 - index * 0.08 }}
            >
              <CheckIcon className="size-2" />
            </span>
            <span className="truncate font-code text-[10.5px] text-white/70">
              {edit.file}
            </span>
            <span className="ml-auto font-code text-[10.5px] text-mint/80">
              {edit.delta}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-1.5 rounded-md bg-mint/10 px-2 py-1.5 text-[11px] text-mint">
          <TerminalIcon className="size-3" />
          Example files updated
        </div>
      </div>
    </div>
  </div>
);

const InlineVisual = () => (
  <div className={cn(frame, "p-3")}>
    <div className="mb-2 flex items-center gap-1.5 rounded-md border border-white/[0.09] bg-white/[0.03] px-2 py-1.5">
      <CommandIcon className="size-3 text-white/35" />
      <span className="text-[9.5px] text-white/45">
        hide completed tasks
      </span>
      <span className="ml-auto rounded bg-white/10 px-1.5 py-0.5 font-code text-[10px] text-white/60">
        ⏎
      </span>
    </div>
    <div className="rounded-md border border-white/[0.06] bg-[#070908] py-1.5">
      <CodeBlock
        lineNumbers
        code={`const tasks = useQuery(api.tasks.list);
- return tasks.map((task) => <TaskRow task={task} />);
+ return tasks
+   .filter((task) => !task.done)
+   .map((task) => <TaskRow task={task} />);`}
        highlight={[2, 3, 4]}
      />
    </div>
    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-sky">
      <AsterMark className="size-2.5" accent="currentColor" />
      Example edit preview
    </p>
  </div>
);

const PreviewVisual = () => (
  <div className={frame}>
    <div className="flex items-center gap-2 border-b border-white/[0.06] bg-[#0d0f0e] px-2.5 py-2">
      <div className="flex gap-1">
        <span className="size-1.5 rounded-full bg-white/20" />
        <span className="size-1.5 rounded-full bg-white/20" />
        <span className="size-1.5 rounded-full bg-white/20" />
      </div>
      <div className="mx-auto flex items-center gap-1 rounded bg-white/[0.06] px-3 py-1 font-code text-[8.5px] text-white/45">
        <span className="size-1 rounded-full bg-mint" />
        preview.local
      </div>
      <ArrowUpRightIcon className="size-3 text-white/30" />
    </div>
    <div className="space-y-2 p-4">
      <p className="text-[8.5px] uppercase tracking-[0.2em] text-mint/80">
        Project preview
      </p>
      <p className="font-display text-lg font-medium leading-tight text-white/90">
        A page from your project.
      </p>
      <p className="text-[12px] leading-relaxed text-white/65">
        Run a supported project and view it beside your files.
      </p>
      <div className="flex items-center gap-1.5 pt-1 text-[8.5px] text-white/30">
        <GlobeIcon className="size-2.5" />
        Project preview
      </div>
    </div>
  </div>
);

const visuals: Record<TabId, React.ReactNode> = {
  agent: <AgentVisual />,
  inline: <InlineVisual />,
  preview: <PreviewVisual />,
};

export const ShowcaseTabs = () => {
  const [active, setActive] = useState<TabId>("agent");
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  const move = (direction: 1 | -1) => {
    const index = tabs.findIndex((tab) => tab.id === active);
    const next = (index + direction + tabs.length) % tabs.length;
    setActive(tabs[next].id);
  };

  return (
    <div className="overflow-hidden rounded-[26px] border border-border bg-card">
      <div className="grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="border-b border-border p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <div
            role="tablist"
            aria-label="Product capabilities"
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                event.preventDefault();
                move(1);
              }
              if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
                event.preventDefault();
                move(-1);
              }
            }}
            className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
          >
            {tabs.map((tab, index) => {
              const selected = tab.id === active;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`showcase-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`showcase-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(tab.id)}
                  className={cn(
                    "group flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors lg:w-full",
                    selected
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "font-code text-[10px]",
                      selected ? "text-mint" : "text-muted-foreground/50",
                    )}
                  >
                    0{index + 1}
                  </span>
                  <span className="whitespace-nowrap text-[13px]">
                    {tab.label}
                  </span>
                  <ChevronRightIcon
                    className={cn(
                      "size-3.5 transition-transform",
                      selected
                        ? "text-foreground lg:translate-x-0"
                        : "-translate-x-1 text-muted-foreground/40 group-hover:translate-x-0",
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-8" key={active}>
            <p className="animate-fade-up text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              {current.kicker}
            </p>
            <h3 className="animate-fade-up mt-3 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] font-medium leading-[1.1] tracking-[-0.03em]">
              {current.title}
            </h3>
            <p className="animate-fade-up mt-3 text-[13px] leading-relaxed text-muted-foreground">
              {current.body}
            </p>
            <ul className="animate-fade-up mt-5 space-y-2">
              {current.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2.5 text-[12.5px] text-foreground/75"
                >
                  <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-mint" />
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative flex items-center bg-secondary/30 p-5 sm:p-8">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 size-72 rounded-full bg-mint/[0.07] blur-3xl"
          />
          <div
            key={`${active}-visual`}
            role="tabpanel"
            id={`showcase-panel-${active}`}
            aria-labelledby={`showcase-tab-${active}`}
            className="animate-fade-up relative w-full"
          >
            {visuals[active]}
              <div className="mt-3 flex items-center justify-between font-code text-[11px] text-muted-foreground/75">
              <span className="flex items-center gap-1.5">
                <PlusIcon className="size-2.5" />
                {active === "agent"
                  ? "sample workspace"
                  : active === "inline"
                    ? "example edit"
                    : "sample preview"}
              </span>
              <span>{active === "agent" ? "example changes" : "interactive"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
