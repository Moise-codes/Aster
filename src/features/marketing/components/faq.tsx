"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { PlusIcon } from "lucide-react";

import { faqs } from "@/features/marketing/data/faqs";

export function Faq({ items = faqs }: { items?: { q: string; a: string }[] }) {
  return (
    <Accordion.Root type="single" collapsible className="flex flex-col divide-y divide-border border-y border-border">
      {items.map((item) => (
        <Accordion.Item key={item.q} value={item.q}>
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-5 text-left text-[16px] font-medium tracking-tight text-foreground transition-colors hover:text-accent-text">
              {item.q}
              <PlusIcon className="size-4 shrink-0 text-subtle transition-transform duration-300 group-data-[state=open]:rotate-45" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-[accordion-up_200ms_ease-out] data-[state=open]:animate-[accordion-down_250ms_ease-out]">
            <p className="max-w-2xl pb-5 text-[15px] leading-relaxed text-muted">{item.a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
