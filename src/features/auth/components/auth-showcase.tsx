"use client";

import { usePathname } from "next/navigation";
import {
  BotIcon,
  CheckIcon,
  FilesIcon,
  GitBranchIcon,
  SearchIcon,
} from "lucide-react";

import { AsterMark } from "@/components/brand";

const kw = "text-(--ide-kw)";
const fn = "text-(--ide-fn)";
const str = "text-(--ide-str)";
const com = "text-(--ide-com) italic";
const pln = "text-(--ide-pln)";

type CodeLine = React.ReactNode;

const billingLines: CodeLine[] = [
  <span key="c" className={com}>
    {"// app/billing/page.tsx"}
  </span>,
  <span key="b1" />,
  <span key="i1">
    <span className={kw}>import</span> {"{ getPlanUsage }"} <span className={kw}>from</span>{" "}
    <span className={str}>{'"@/lib/billing"'}</span>
    <span className={pln}>;</span>
  </span>,
  <span key="i2">
    <span className={kw}>import</span> {"{ PlanCard }"} <span className={kw}>from</span>{" "}
    <span className={str}>{'"@/components/plan-card"'}</span>
    <span className={pln}>;</span>
  </span>,
  <span key="i3">
    <span className={kw}>import</span> {"{ UsageChart }"} <span className={kw}>from</span>{" "}
    <span className={str}>{'"@/components/usage-chart"'}</span>
    <span className={pln}>;</span>
  </span>,
  <span key="i4">
    <span className={kw}>import</span> {"{ UpgradeButton }"} <span className={kw}>from</span>{" "}
    <span className={str}>{'"@/components/upgrade-button"'}</span>
    <span className={pln}>;</span>
  </span>,
  <span key="b2" />,
  <span key="t">
    <span className={kw}>type</span> <span className={fn}>UsagePoint</span>
    <span className={pln}> = {"{"} label: string; tokens: number {"}"};</span>
  </span>,
  <span key="b3" />,
  <span key="f">
    <span className={kw}>export default async function</span>{" "}
    <span className={fn}>BillingPage</span>
    <span className={pln}>() {"{"}</span>
  </span>,
  <span key="a">
    {"  "}
    <span className={kw}>const</span> {"{ plan, usage }"} = <span className={kw}>await</span>{" "}
    <span className={fn}>getPlanUsage</span>
    <span className={pln}>();</span>
  </span>,
  <span key="b4" />,
  <span key="r">
    {"  "}
    <span className={kw}>return</span> <span className={pln}>(</span>
  </span>,
  <span key="m">
    {"    "}
    <span className={fn}>{"<main"}</span>
    <span className={pln}> className=</span>
    <span className={str}>{'"mx-auto max-w-3xl p-8"'}</span>
    <span className={fn}>{">"}</span>
  </span>,
  <span key="h">
    {"      "}
    <span className={fn}>{"<header>"}</span>
  </span>,
  <span key="h1">
    {"        "}
    <span className={fn}>{"<h1"}</span>
    <span className={pln}> className=</span>
    <span className={str}>{'"text-2xl font-semibold"'}</span>
    <span className={fn}>{">"}</span>
    <span className={pln}>Billing</span>
    <span className={fn}>{"</h1>"}</span>
  </span>,
  <span key="p">
    {"        "}
    <span className={fn}>{"<p"}</span>
    <span className={pln}> className=</span>
    <span className={str}>{'"text-sm text-muted-foreground"'}</span>
    <span className={fn}>{">"}</span>
  </span>,
  <span key="pt">
    {"          "}
    <span className={pln}>Manage your plan and usage.</span>
  </span>,
  <span key="pc">
    {"        "}
    <span className={fn}>{"</p>"}</span>
  </span>,
  <span key="hc">
    {"      "}
    <span className={fn}>{"</header>"}</span>
  </span>,
  <span key="p1">
    {"      "}
    <span className={fn}>{"<PlanCard"}</span>
    <span className={pln}> plan={"{plan}"} usage={"{usage}"} </span>
    <span className={fn}>{"/>"}</span>
  </span>,
  <span key="p2">
    {"      "}
    <span className={fn}>{"<UsageChart"}</span>
    <span className={pln}> data={"{usage.series}"} </span>
    <span className={fn}>{"/>"}</span>
  </span>,
  <span key="p3">
    {"      "}
    <span className={fn}>{"<UpgradeButton"}</span>
    <span className={pln}> plan={"{plan}"} </span>
    <span className={fn}>{"/>"}</span>
  </span>,
  <span key="cl">
    {"    "}
    <span className={fn}>{"</main>"}</span>
  </span>,
  <span key="s">
    {"  "}
    <span className={pln}>);</span>
  </span>,
  <span key="e">
    <span className={pln}>{"}"}</span>
  </span>,
];

const heroLines: CodeLine[] = [
  <span key="c" className={com}>
    {"// components/hero.tsx"}
  </span>,
  <span key="u">
    <span className={com}>{'"use client";'}</span>
  </span>,
  <span key="b1" />,
  <span key="i1">
    <span className={kw}>import</span> {"{ AgentPrompt }"} <span className={kw}>from</span>{" "}
    <span className={str}>{'"./agent-prompt"'}</span>
    <span className={pln}>;</span>
  </span>,
  <span key="i2">
    <span className={kw}>import</span> {"{ BackgroundGrid }"} <span className={kw}>from</span>{" "}
    <span className={str}>{'"./background-grid"'}</span>
    <span className={pln}>;</span>
  </span>,
  <span key="b2" />,
  <span key="f">
    <span className={kw}>export function</span> <span className={fn}>Hero</span>
    <span className={pln}>() {"{"}</span>
  </span>,
  <span key="r">
    {"  "}
    <span className={kw}>return</span> <span className={pln}>(</span>
  </span>,
  <span key="s1">
    {"    "}
    <span className={fn}>{"<section"}</span>
    <span className={pln}> className=</span>
    <span className={str}>{'"relative overflow-hidden"'}</span>
    <span className={fn}>{">"}</span>
  </span>,
  <span key="g">
    {"      "}
    <span className={fn}>{"<BackgroundGrid"}</span>
    <span className={pln}> </span>
    <span className={fn}>{"/>"}</span>
  </span>,
  <span key="w">
    {"      "}
    <span className={fn}>{"<div"}</span>
    <span className={pln}> className=</span>
    <span className={str}>{'"mx-auto max-w-4xl px-6 py-24 text-center"'}</span>
    <span className={fn}>{">"}</span>
  </span>,
  <span key="e">
    {"        "}
    <span className={fn}>{"<p"}</span>
    <span className={pln}> className=</span>
    <span className={str}>{'"text-xs font-medium uppercase tracking-[0.2em] text-mint"'}</span>
    <span className={fn}>{">"}</span>
    <span className={pln}>Aster Studio</span>
    <span className={fn}>{"</p>"}</span>
  </span>,
  <span key="h">
    {"        "}
    <span className={fn}>{"<h1"}</span>
    <span className={pln}> className=</span>
    <span className={str}>{'"mt-4 font-display text-5xl tracking-tight"'}</span>
    <span className={fn}>{">"}</span>
  </span>,
  <span key="t">
    {"          "}
    <span className={pln}>Describe it. Build it. Ship it.</span>
  </span>,
  <span key="hc">
    {"        "}
    <span className={fn}>{"</h1>"}</span>
  </span>,
  <span key="sub">
    {"        "}
    <span className={fn}>{"<p"}</span>
    <span className={pln}> className=</span>
    <span className={str}>{'"mx-auto mt-4 max-w-xl text-muted-foreground"'}</span>
    <span className={fn}>{">"}</span>
  </span>,
  <span key="st">
    {"          "}
    <span className={pln}>The AI-native code studio in your browser.</span>
  </span>,
  <span key="scc">
    {"        "}
    <span className={fn}>{"</p>"}</span>
  </span>,
  <span key="ap">
    {"        "}
    <span className={fn}>{"<AgentPrompt"}</span>
    <span className={pln}> </span>
    <span className={fn}>{"/>"}</span>
  </span>,
  <span key="wc">
    {"      "}
    <span className={fn}>{"</div>"}</span>
  </span>,
  <span key="sc">
    {"    "}
    <span className={fn}>{"</section>"}</span>
  </span>,
  <span key="p">
    {"  "}
    <span className={pln}>);</span>
  </span>,
  <span key="e2">
    <span className={pln}>{"}"}</span>
  </span>,
];

type ShowcaseVariant = {
  fileName: string;
  tabLabel: string;
  code: CodeLine[];
  explorer: { name: string; depth: number; active?: boolean }[];
  prompt: string;
  steps: string[];
  stat: string;
};

const variants: Record<"sign-in" | "sign-up", ShowcaseVariant> = {
  "sign-in": {
    fileName: "billing/page.tsx",
    tabLabel: "billing/page.tsx",
    code: billingLines,
    explorer: [
      { name: "app", depth: 0 },
      { name: "billing", depth: 1 },
      { name: "page.tsx", depth: 2, active: true },
      { name: "layout.tsx", depth: 2 },
      { name: "lib", depth: 0 },
      { name: "billing.ts", depth: 1 },
    ],
    prompt: "Add usage meters to billing.",
    steps: [
      "Reading schema & plan query",
      "Creating billing/page.tsx",
      "Wiring usage chart & CTA",
      "Running typecheck",
    ],
    stat: "+186 −12",
  },
  "sign-up": {
    fileName: "components/hero.tsx",
    tabLabel: "hero.tsx",
    code: heroLines,
    explorer: [
      { name: "src", depth: 0 },
      { name: "components", depth: 1 },
      { name: "hero.tsx", depth: 2, active: true },
      { name: "agent-prompt.tsx", depth: 2 },
      { name: "site-header.tsx", depth: 2 },
      { name: "lib", depth: 1 },
      { name: "utils.ts", depth: 2 },
    ],
    prompt: "Generate a hero for the landing page.",
    steps: [
      "Reading brand tokens & fonts",
      "Creating components/hero.tsx",
      "Composing headline & prompt",
      "Running typecheck",
    ],
    stat: "+94 −8",
  },
};

export const AuthShowcase = () => {
  const pathname = usePathname();
  const variant = pathname?.startsWith("/sign-up")
    ? variants["sign-up"]
    : variants["sign-in"];

  return (
    <div className="auth-ide relative h-full min-h-0 w-full overflow-hidden rounded-2xl border border-(--ide-line) bg-(--ide-bg) shadow-(--ide-shadow)">
      {/* Window chrome */}
      <div className="flex h-10 items-center gap-2 border-b border-(--ide-line-soft) bg-(--ide-panel) px-3">
        <span className="size-2 rounded-full bg-(--ide-fg-4)" />
        <span className="size-2 rounded-full bg-(--ide-fg-4)" />
        <span className="size-2 rounded-full bg-(--ide-fg-4)" />
        <div className="ml-2 flex items-center gap-1.5 rounded-md border border-(--ide-line-soft) bg-(--ide-raised) px-2 py-1 font-code text-[9px] text-(--ide-fg-3)">
          {variant.tabLabel}
        </div>
        <span className="ml-auto flex items-center gap-1 text-[8px] text-mint/80">
          <span className="size-1 rounded-full bg-mint" />
          agent live
        </span>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Activity rail */}
        <div className="flex w-9 shrink-0 flex-col items-center gap-1 border-r border-(--ide-line-faint) bg-(--ide-sunken) py-2.5">
          {[FilesIcon, SearchIcon, GitBranchIcon, BotIcon].map((Icon, index) => (
            <span
              key={index}
              className={`flex size-6 items-center justify-center rounded-md ${
                index === 3 ? "bg-mint/15 text-mint" : "text-(--ide-fg-4)"
              }`}
            >
              <Icon className="size-3" />
            </span>
          ))}
        </div>

        {/* File explorer */}
        <div className="hidden w-[104px] shrink-0 flex-col gap-0.5 border-r border-(--ide-line-faint) bg-(--ide-sunken) p-2.5 sm:flex">
          <p className="mb-1.5 font-code text-[8px] uppercase tracking-[0.16em] text-(--ide-fg-4)">
            Explorer
          </p>
          {variant.explorer.map((file) => (
            <span
              key={file.name}
              className={`flex items-center gap-1 truncate rounded px-1 py-0.5 font-code text-[9px] ${
                file.active ? "bg-mint/15 text-mint" : "text-(--ide-fg-3)"
              }`}
              style={{ paddingLeft: `${4 + file.depth * 10}px` }}
            >
              {file.name}
            </span>
          ))}
        </div>

        {/* Code editor */}
        <div className="min-w-0 flex-1 overflow-hidden p-3 font-code text-[10px] leading-[1.85]">
          {variant.code.map((line, index) => (
            <div key={index} className="flex">
              <span className="w-5 shrink-0 select-none pr-2 text-right text-(--ide-fg-5)">
                {index + 1}
              </span>
              <span className="whitespace-pre">{line}</span>
            </div>
          ))}
        </div>

        {/* Agent panel */}
        <div className="flex w-[132px] shrink-0 flex-col border-l border-(--ide-line-faint) bg-(--ide-sunken)">
          <div className="flex items-center gap-1.5 border-b border-(--ide-line-faint) px-2.5 py-2">
            <BotIcon className="size-3 text-mint" />
            <span className="font-code text-[8px] uppercase tracking-[0.16em] text-(--ide-fg-4)">
              Aster
            </span>
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-hidden p-2.5">
            <div className="rounded-lg rounded-bl-sm bg-(--ide-raised) px-2 py-1.5 text-[8.5px] leading-snug text-(--ide-fg-2)">
              {variant.prompt}
            </div>
            {variant.steps.map((step, index) => (
              <div
                key={step}
                className="flex items-start gap-1.5 text-[8.5px] leading-snug text-(--ide-fg-3)"
              >
                <span className="mt-px flex size-3 shrink-0 items-center justify-center rounded-full bg-mint/15 text-mint">
                  {index === variant.steps.length - 1 ? (
                    <CheckIcon className="size-2" />
                  ) : (
                    <AsterMark className="size-2" accent="#8CF0A6" />
                  )}
                </span>
                {step}
              </div>
            ))}
          </div>
          <div className="border-t border-(--ide-line-faint) px-2.5 py-2">
            <div className="flex items-center justify-between rounded-md border border-mint/20 bg-mint/[0.07] px-2 py-1.5 text-[8px] text-mint/90">
              <span>Build passed</span>
              <span className="font-code">{variant.stat}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex h-8 shrink-0 items-center gap-3 border-t border-(--ide-line-faint) bg-(--ide-panel) px-3 font-code text-[8px] text-(--ide-fg-4)">
        <span className="flex items-center gap-1 text-mint/80">
          <GitBranchIcon className="size-2.5" />
          main
        </span>
        <span>{variant.fileName}</span>
        <span className="ml-auto flex items-center gap-1 text-mint/70">
          <CheckIcon className="size-2.5" />
          No errors
        </span>
      </div>
    </div>
  );
};
