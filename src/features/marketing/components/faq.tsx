"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { defaultFaqs, type FaqItem } from "@/features/marketing/data/faqs";

export const Faq = ({
  items = defaultFaqs,
  className,
}: {
  items?: FaqItem[];
  className?: string;
}) => {
  return (
    <Accordion type="single" collapsible className={className ?? "w-full"}>
      {items.map((item, index) => (
        <AccordionItem
          key={item.question}
          value={`item-${index}`}
          className="border-b border-border"
        >
          <AccordionTrigger className="py-5 text-left text-[15px] font-medium text-foreground/85 hover:text-foreground hover:no-underline sm:text-base">
            {item.question}
          </AccordionTrigger>
          <AccordionContent className="max-w-2xl pb-5 text-sm leading-relaxed text-muted-foreground">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
};
