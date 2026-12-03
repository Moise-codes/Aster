"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { PlusIcon } from "lucide-react";

import { useRevealOnView } from "@/components/effects/reveal";
import { faqs } from "@/features/marketing/data/faqs";
import { cn } from "@/lib/utils";

/** Questions as separate cards (`cards`, the default) or as a ruled list (`list`). */
export function Faq({ items = faqs, variant = "cards" }: { items?: { q: string; a: string }[]; variant?: "cards" | "list" }) {
  const cards = variant === "cards";
  const ref = useRevealOnView<HTMLDivElement>();
  return (
    <Accordion.Root
      ref={ref}
      type="single"
      collapsible
      className={cn("stagger flex flex-col", cards ? "gap-3" : "divide-y divide-border border-y border-border")}
    >
      {items.map((item) => (
        <Accordion.Item
          key={item.q}
          value={item.q}
          className={cn(
            cards &&
              "rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong data-[state=open]:border-border-strong data-[state=open]:bg-surface-2/60",
          )}
        >
          <Accordion.Header>
            <Accordion.Trigger
              className={cn(
                "group flex w-full items-center justify-between gap-6 text-left text-[15.5px] font-medium tracking-tight text-foreground transition-colors",
                cards ? "rounded-2xl px-5 py-5 sm:px-6" : "py-5 hover:text-accent-text",
              )}
            >
              {item.q}
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border-strong text-subtle transition-[transform,color,border-color] duration-300 group-hover:text-foreground group-data-[state=open]:rotate-45 group-data-[state=open]:border-accent-line group-data-[state=open]:text-accent-text">
                <PlusIcon className="size-3.5" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-[accordion-up_200ms_ease-out] data-[state=open]:animate-[accordion-down_250ms_ease-out]">
            <p className={cn("max-w-2xl pb-5 text-[15px] leading-relaxed text-muted", cards && "px-5 sm:px-6")}>{item.a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
