"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRightIcon, CheckIcon, MinusIcon } from "lucide-react";

import { AsterMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "yearly";

const plans = [
  {
    name: "Composer",
    tagline: "Everything you need to build your first real product.",
    monthly: 0,
    yearly: 0,
    cta: "Start for free",
    href: "/dashboard",
    featured: false,
    features: [
      "3 active projects",
      "Full browser IDE + preview",
      "100 AI messages / month",
      "Inline suggestions & Cmd+K",
      "Community support",
    ],
  },
  {
    name: "Studio",
    tagline: "For builders shipping every day with an AI engineer.",
    monthly: 20,
    yearly: 17,
    cta: "Start 14-day trial",
    href: "/dashboard",
    featured: true,
    features: [
      "Unlimited projects",
      "3,000 AI messages / month",
      "Agent mode with file tools",
      "GitHub import & export",
      "Desktop app for macOS, Windows & Linux",
      "Priority preview environments",
    ],
  },
  {
    name: "Atelier",
    tagline: "Shared context, controls and support for teams.",
    monthly: 40,
    yearly: 34,
    cta: "Talk to us",
    href: "/contact",
    featured: false,
    features: [
      "Everything in Studio",
      "Shared team workspaces",
      "Roles, permissions & SSO",
      "Usage analytics and caps",
      "Audit logs",
      "Dedicated success manager",
    ],
  },
];

const comparison = [
  {
    group: "Workspace",
    rows: [
      { label: "Projects", values: ["3", "Unlimited", "Unlimited"] },
      { label: "AI messages / month", values: ["100", "3,000", "Custom"] },
      { label: "Agent mode", values: [false, true, true] },
      { label: "GitHub import & export", values: [false, true, true] },
      { label: "Desktop app", values: [true, true, true] },
    ],
  },
  {
    group: "Collaboration",
    rows: [
      { label: "Team members", values: ["1", "1", "Unlimited"] },
      { label: "Shared workspaces", values: [false, false, true] },
      { label: "Roles & permissions", values: [false, false, true] },
      { label: "SSO & audit logs", values: [false, false, true] },
    ],
  },
  {
    group: "Support",
    rows: [
      { label: "Community", values: [true, true, true] },
      { label: "Priority email", values: [false, true, true] },
      { label: "Dedicated manager", values: [false, false, true] },
    ],
  },
];

const priceLabel = (plan: (typeof plans)[number], billing: Billing) => {
  const price = billing === "yearly" ? plan.yearly : plan.monthly;
  return price === 0 ? "$0" : `$${price}`;
};

const CellValue = ({ value }: { value: string | boolean }) => {
  if (value === true) {
    return <CheckIcon className="mx-auto size-4 text-mint" />;
  }
  if (value === false) {
    return <MinusIcon className="mx-auto size-4 text-muted-foreground/70" />;
  }
  return <span className="text-[13px] text-foreground/80">{value}</span>;
};

export const PricingPlans = () => {
  const [billing, setBilling] = useState<Billing>("yearly");

  return (
    <div>
      <div className="mb-10 flex justify-center">
        <div
          role="group"
          aria-label="Billing period"
          className="relative grid grid-cols-2 items-center rounded-full border border-border bg-secondary/50 p-1"
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              billing === "monthly" && "translate-x-full",
            )}
          />
          {(["yearly", "monthly"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setBilling(option)}
              aria-pressed={billing === option}
              className={cn(
                "relative z-10 rounded-full px-4 py-1.5 text-center text-[12px] font-medium capitalize transition-colors sm:px-5",
                billing === option
                  ? "text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
              {option === "yearly" && (
                <span
                  className={cn(
                    "ml-1.5 text-[10px]",
                    billing === option ? "text-background/60" : "text-mint",
                  )}
                >
                  −15%
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              "relative flex flex-col rounded-2xl border p-6 transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5",
              plan.featured
                ? "border-mint/30 bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                : "border-border bg-secondary/40 hover:border-foreground/20",
            )}
          >
            {plan.featured && (                <span className="absolute -top-3 left-6 flex items-center gap-1.5 rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-mint">
                  <AsterMark className="size-2.5" accent="currentColor" />
                  Most popular
                </span>
            )}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold tracking-tight">
                  {plan.name}
                </h3>
                <p className="mt-2 max-w-[26ch] text-[13px] leading-relaxed text-muted-foreground">
                  {plan.tagline}
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-end gap-1.5">
              <span className="font-display text-5xl font-semibold tracking-tight">
                {priceLabel(plan, billing)}
              </span>
              <span className="pb-1.5 text-xs text-muted-foreground">
                {plan.monthly === 0
                  ? "forever"
                  : billing === "yearly"
                    ? "/ month, billed yearly"
                    : "/ month"}
              </span>
            </div>

            <Button
              asChild
              className={cn(
                "mt-6 h-10 w-full rounded-full text-[13px]",
                plan.featured
                  ? "bg-mint text-mint-contrast hover:bg-mint/85"
                  : "border border-border bg-secondary/50 text-foreground hover:bg-secondary",
              )}
            >
              <Link href={plan.href}>
                {plan.cta}
                <ArrowUpRightIcon className="size-3.5" />
              </Link>
            </Button>

            <ul className="mt-7 space-y-3">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-[13px] text-foreground/70"
                >
                  <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-mint/10 text-mint">
                    <CheckIcon className="size-2.5" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-20">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-tight">
              Compare plans
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              From your first commit to a full product team.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-6 text-center text-[11px] uppercase tracking-[0.14em] text-muted-foreground sm:w-[300px]">
            <span>Composer</span>
            <span className="text-foreground">Studio</span>
            <span>Atelier</span>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border">
          {comparison.map((group) => (
            <div key={group.group}>
              <div className="border-b border-border bg-secondary/50 px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {group.group}
              </div>
              {group.rows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[1.4fr_1fr_1fr_1fr] items-center border-b border-white/[0.05] px-4 py-3 text-sm last:border-0"
                >
                  <span className="pr-3 text-[13px] text-foreground/75">
                    {row.label}
                  </span>
                  {row.values.map((value, index) => (
                    <div key={index} className="text-center">
                      <CellValue value={value} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
