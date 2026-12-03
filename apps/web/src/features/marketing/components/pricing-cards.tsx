"use client";

import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Reveal } from "@/components/effects/reveal";
import { Button } from "@/components/ui/button";
import { plans } from "@/features/marketing/data/pricing";
import { cn } from "@/lib/utils";

export function PricingCards({ className }: { className?: string }) {
  const [yearly, setYearly] = useState(true);

  return (
    <div className={cn("flex flex-col items-center gap-10", className)}>
      <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border border-border bg-surface p-1">
        {[
          { label: "Monthly", value: false },
          { label: "Yearly", value: true },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={yearly === option.value}
            onClick={() => setYearly(option.value)}
            className={cn(
              "flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] transition-colors",
              yearly === option.value ? "bg-surface-3 text-foreground" : "text-muted hover:text-foreground",
            )}
          >
            {option.label}
            {option.value && <span className="rounded-full bg-accent-soft px-1.5 text-[10.5px] text-accent-text">−20%</span>}
          </button>
        ))}
      </div>

      <Reveal variant="stagger" className="grid w-full gap-4 [--stagger-step:110ms] lg:grid-cols-3">
        {plans.map((plan) => {
          const price = yearly ? plan.price.yearly : plan.price.monthly;
          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-3xl border p-7",
                plan.featured ? "border-beam border-accent-line bg-surface shadow-elevated" : "border-border bg-surface/60",
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium tracking-tight">{plan.name}</h3>
                {plan.availability && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                      plan.featured ? "bg-accent text-accent-foreground" : "border border-border-strong text-muted",
                    )}
                  >
                    {plan.availability}
                  </span>
                )}
              </div>
              <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-muted">{plan.blurb}</p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-5xl font-medium tracking-[-0.04em] tabular-nums">${price}</span>
                <span className="text-sm text-subtle">{price === 0 ? "forever" : plan.id === "team" ? "/ user / mo" : "/ month"}</span>
              </div>
              <p className="mt-1 h-4 text-xs text-subtle">{yearly && price > 0 ? "billed yearly" : ""}</p>
              <Button asChild className="mt-6 w-full" variant={plan.featured ? "primary" : "secondary"}>
                <Link href={plan.cta.href}>{plan.cta.label}</Link>
              </Button>
              <ul className="mt-7 flex flex-col gap-3 border-t border-border pt-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-muted">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-accent-text" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </Reveal>
    </div>
  );
}
