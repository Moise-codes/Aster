"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckIcon,
  ChevronRightIcon,
  GitBranchIcon,
  GitCommitHorizontalIcon,
  TerminalIcon,
} from "lucide-react";

import { AsterMark } from "@/components/brand";
import { cn } from "@/lib/utils";

/** Reveals once, when the demo first scrolls into view. */
const useInView = <T extends HTMLElement>() => {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "-60px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView]);

  return { ref, inView };
};

const Panel = ({ children }: { children: React.ReactNode }) => (
  <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0a0c0b]">
    {children}
  </div>
);

const PanelHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="flex h-8 items-center gap-2 border-b border-white/[0.06] px-2.5">
    {children}
  </div>
);

const Chip = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "rounded px-1.5 py-0.5 font-code text-[10.5px] transition-colors",
      active
        ? "bg-mint/15 text-mint"
        : "text-white/35 hover:bg-white/[0.06] hover:text-white/70",
    )}
  >
    {children}
  </button>
);

/* ----------------------------------------------------------------- agent -- */

const agentRuns = [
  {
    label: "Create a contact page",
    short: "Contact",
    steps: [
      "Read the existing routes and navigation",
      "Created app/contact/page.tsx",
      "Updated the navigation link",
      "Changed files are ready to inspect",
    ],
    files: [
      { name: "contact/page.tsx", delta: "+38" },
      { name: "components/site-nav.tsx", delta: "+3 −1" },
    ],
  },
  {
    label: "Adjust the app's color palette",
    short: "Theme",
    steps: [
      "Read the existing theme variables",
      "Updated the color values in globals.css",
      "Kept the current light and dark tokens",
      "Changed file is ready to inspect",
    ],
    files: [
      { name: "app/globals.css", delta: "+8 −4" },
    ],
  },
  {
    label: "Create a settings route",
    short: "Route",
    steps: [
      "Read the app route structure",
      "Created app/settings/page.tsx",
      "Added a link to the workspace navigation",
      "Changed files are ready to inspect",
    ],
    files: [{ name: "settings/page.tsx", delta: "+42" }, { name: "components/navbar.tsx", delta: "+2" }],
  },
];

export const AgentConsole = () => {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(0);
  const run = agentRuns[index];
  const complete = visible >= run.steps.length;

  useEffect(() => {
    if (!inView || complete) return;
    const timer = window.setTimeout(
      () => setVisible((value) => value + 1),
      visible === 0 ? 240 : 620,
    );
    return () => window.clearTimeout(timer);
  }, [inView, complete, visible]);

  return (
    <div ref={ref}>
      <Panel>
        <PanelHeader>
          <AsterMark className="size-3 text-white/70" />
          <span className="text-[12px] font-normal text-white/75">
            Aster agent
          </span>
          <div className="ml-auto flex items-center gap-0.5">
            {agentRuns.map((item, itemIndex) => (
              <Chip
                key={item.short}
                active={index === itemIndex}
                onClick={() => {
                  setIndex(itemIndex);
                  setVisible(0);
                }}
              >
                {item.short}
              </Chip>
            ))}
          </div>
        </PanelHeader>

        <div className="space-y-2 p-2.5">
          <div className="ml-auto w-fit max-w-[92%] rounded-lg rounded-br-sm bg-white/[0.07] px-2.5 py-1.5 text-[12px] leading-relaxed text-white/75">
            {run.label}
          </div>

          {run.steps.slice(0, visible).map((step, stepIndex) => {
            const isLast = stepIndex === visible - 1 && !complete;
            return (
              <p
                key={step}
                className="animate-tick flex items-start gap-2 text-[12px] leading-relaxed text-white/70"
              >
                <span
                  className={cn(
                    "mt-px flex size-3 shrink-0 items-center justify-center rounded-full",
                    isLast
                      ? "bg-white/10 text-white/50"
                      : "bg-mint/15 text-mint",
                  )}
                >
                  {isLast ? (
                    <span className="size-1 animate-pulse-soft rounded-full bg-current" />
                  ) : (
                    <CheckIcon className="size-2" />
                  )}
                </span>
                {step}
              </p>
            );
          })}

          {complete && (
            <div className="animate-tick space-y-1 border-t border-white/[0.06] pt-2">
              {run.files.map((file) => (
                <p
                  key={file.name}
                  className="flex items-center gap-1.5 font-code text-[11px] text-white/70"
                >
                  <ChevronRightIcon className="size-2.5 text-white/25" />
                  {file.name}
                  <span className="ml-auto text-mint/60">{file.delta}</span>
                </p>
              ))}
              <p className="flex items-center gap-1.5 pt-0.5 text-[11px] text-mint/90">
                <TerminalIcon className="size-2.5" />
                Example files updated
              </p>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
};

/* -------------------------------------------------------------- terminal -- */

const terminalCommands = [
  {
    cmd: "npm run dev",
    short: "dev",
    lines: [
      { text: "▲ Next.js 16.1.1", tone: "text-sky" },
      { text: "- Local: http://localhost:3000", tone: "text-white/45" },
      { text: "- Ready in 812ms", tone: "text-mint" },
      { text: "✓ Compiled /app/page.tsx", tone: "text-white/35" },
    ],
  },
  {
    cmd: "npx convex dev",
    short: "convex",
    lines: [
      { text: "✓ Convex functions ready", tone: "text-mint" },
      { text: "  dashboard: tasks.list, tasks.toggle", tone: "text-white/40" },
      { text: "  watching convex/ for changes", tone: "text-white/30" },
    ],
  },
  {
    cmd: "git status --short",
    short: "git",
    lines: [
      { text: " M src/app/page.tsx", tone: "text-white/45" },
      { text: " M src/components/task-row.tsx", tone: "text-white/45" },
      { text: "Sample output", tone: "text-white/35" },
    ],
  },
];

export const TerminalDemo = () => {
  const [active, setActive] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const command = terminalCommands[active];

  useEffect(() => {
    if (revealed >= command.lines.length) return;
    const timer = window.setTimeout(
      () => setRevealed((value) => value + 1),
      revealed === 0 ? 220 : 320,
    );
    return () => window.clearTimeout(timer);
  }, [revealed, command.lines.length]);

  return (
    <Panel>
      <PanelHeader>
        <div className="flex gap-1">
          <span className="size-1.5 rounded-full bg-white/15" />
          <span className="size-1.5 rounded-full bg-white/15" />
          <span className="size-1.5 rounded-full bg-white/15" />
        </div>
        <span className="text-[11px] text-white/60">sample terminal</span>
        <div className="ml-auto flex items-center gap-0.5">
          {terminalCommands.map((item, itemIndex) => (
            <Chip
              key={item.short}
              active={active === itemIndex}
              onClick={() => {
                setActive(itemIndex);
                setRevealed(0);
              }}
            >
              {item.short}
            </Chip>
          ))}
        </div>
      </PanelHeader>

      <div className="min-h-[118px] space-y-1 p-2.5 font-code text-[11px] leading-[1.7]">
        <p className="text-white/60">
          <span className="text-mint/70">❯</span> {command.cmd}
        </p>
        {command.lines.slice(0, revealed).map((line) => (
          <p key={line.text} className={cn("animate-tick", line.tone)}>
            {line.text}
          </p>
        ))}
        <p className="flex items-center text-white/40">
          <span className="text-mint/70">❯</span>
          <span className="animate-caret ml-1 inline-block h-3 w-1.5 bg-white/60" />
        </p>
      </div>
    </Panel>
  );
};

/* ---------------------------------------------------------------- branch -- */

const branches = [
  {
    name: "Import repository",
    status: "Step 1",
    commits: [
      { message: "Choose a repository in GitHub", },
      { message: "Open its files in the workspace", },
    ],
  },
  {
    name: "Export project",
    status: "Step 2",
    commits: [
      { message: "Choose the GitHub destination", },
      { message: "Send project files to the repository", },
    ],
  },
];

export const BranchDemo = () => {
  const [active, setActive] = useState(0);
  const branch = branches[active];

  return (
    <Panel>
      <PanelHeader>
        <GitBranchIcon className="size-3 text-white/50" />
        <span className="text-[11px] text-white/65">GitHub workflow example</span>
        <span className="ml-auto flex items-center gap-1 font-code text-[10px] text-mint/80">
          <span className="size-1 rounded-full bg-mint" />
          sample
        </span>
      </PanelHeader>

      <div className="space-y-1.5 p-2.5">
        {branches.map((item, itemIndex) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setActive(itemIndex)}
            aria-pressed={active === itemIndex}
            className={cn(
              "flex w-full items-center gap-2 rounded-md border px-2 py-1.5 text-left transition-colors",
              active === itemIndex
                ? "border-mint/25 bg-mint/[0.08]"
                : "border-white/[0.07] bg-white/[0.02] hover:border-white/15",
            )}
          >
            <GitBranchIcon
              className={cn(
                "size-3",
                active === itemIndex ? "text-mint" : "text-white/35",
              )}
            />
            <span
              className={cn(
                "font-code text-[11px]",
                active === itemIndex ? "text-white/85" : "text-white/50",
              )}
            >
              {item.name}
            </span>
            <span className="ml-auto rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-white/55">
              {item.status}
            </span>
          </button>
        ))}

        <div className="animate-tick space-y-1.5 border-t border-white/[0.06] pt-2">
          {branch.commits.map((commit) => (
            <div key={commit.message} className="flex items-center gap-2">
              <GitCommitHorizontalIcon className="size-3 shrink-0 text-white/25" />
              <span className="truncate text-[11px] text-white/70">
                {commit.message}
              </span>
            </div>
          ))}
        </div>
        <p className="border-t border-white/[0.06] pt-2 text-[10.5px] text-white/60">
          Example steps · connect GitHub to transfer a project
        </p>
      </div>
    </Panel>
  );
};
