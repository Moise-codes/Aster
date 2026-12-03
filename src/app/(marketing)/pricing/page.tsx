import { CheckIcon, MinusIcon } from "lucide-react";
import type { Metadata } from "next";

import { Reveal } from "@/components/effects/reveal";
import { Container, SectionHeading } from "@/components/ui/section";
import { CtaBand } from "@/features/marketing/components/cta-band";
import { Faq } from "@/features/marketing/components/faq";
import { PageHero } from "@/features/marketing/components/page-hero";
import { PricingCards } from "@/features/marketing/components/pricing-cards";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Umuhanga is free during early access. Pro and Team plans open at launch.",
};

type Cell = boolean | string;
const rows: { group: string; items: [string, Cell, Cell, Cell][] }[] = [
  {
    group: "Editor",
    items: [
      ["Browser editor, terminal and preview", true, true, true],
      ["Themes, layouts and keymaps", true, true, true],
      ["Desktop app", false, true, true],
      ["Cloud projects", "3", "Unlimited", "Unlimited"],
    ],
  },
  {
    group: "AI",
    items: [
      ["Completions and ⌘K inline edits", true, true, true],
      ["Agent with plan, diff and review", true, true, true],
      ["Usage limits", "Starter", "Higher", "Higher"],
      ["Bring your own model key", true, true, true],
    ],
  },
  {
    group: "Team",
    items: [
      ["Shared projects and agent rules", false, false, true],
      ["Central billing", false, false, true],
      ["Admin controls", false, false, true],
      ["Support", "Community", "Email", "Priority email"],
    ],
  },
];

function Value({ value }: { value: Cell }) {
  if (value === true) return <CheckIcon className="mx-auto size-4 text-accent-text" aria-label="Included" />;
  if (value === false) return <MinusIcon className="mx-auto size-4 text-faint" aria-label="Not included" />;
  return <span className="text-sm text-muted">{value}</span>;
}

const pricingFaqs = [
  {
    q: "Is it really free right now?",
    a: "Yes. During early access the Hobby plan is free and includes the editor and the agent. Paid plans open at launch, and we will tell you well before anything changes.",
  },
  {
    q: "What happens to my projects when paid plans launch?",
    a: "They stay yours. Hobby remains a free plan; if you go over its project limit you can keep your existing projects and choose what to keep active.",
  },
  {
    q: "Do requests with my own API key count toward limits?",
    a: "No. Requests made with your own provider key are billed by your provider and do not use plan limits.",
  },
  {
    q: "Which currencies will you accept?",
    a: "We plan to accept major cards in USD, plus local payment options in Rwanda including mobile money. Details will be on this page before launch.",
  },
];

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Free while we build it together."
        description="The full editor and agent are free during early access. Pro and Team open at launch, priced for people who ship."
      />

      <Container className="pb-24">
        <Reveal>
          <PricingCards />
        </Reveal>
      </Container>

      <section className="py-20 sm:py-28">
        <Container>
          <Reveal>
            <SectionHeading eyebrow="Compare" title="What each plan includes." />
          </Reveal>
          <Reveal delay={0.1} className="mt-12 overflow-x-auto rounded-3xl border border-border bg-surface/60">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="w-2/5 px-6 py-5 text-sm font-medium text-subtle">
                    Feature
                  </th>
                  {["Hobby", "Pro", "Team"].map((name) => (
                    <th key={name} scope="col" className="px-6 py-5 text-center text-sm font-medium text-foreground">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              {rows.map((group) => (
                <tbody key={group.group}>
                  <tr>
                    <th colSpan={4} scope="colgroup" className="text-eyebrow bg-surface-2/50 px-6 py-3 text-left text-subtle">
                      {group.group}
                    </th>
                  </tr>
                  {group.items.map(([label, ...values]) => (
                    <tr key={label} className="border-t border-border">
                      <th scope="row" className="px-6 py-4 text-sm font-normal text-muted">
                        {label}
                      </th>
                      {values.map((value, i) => (
                        <td key={i} className="px-6 py-4 text-center">
                          <Value value={value} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </Reveal>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading align="left" eyebrow="Billing" title="Pricing questions." />
          </Reveal>
          <Reveal delay={0.1}>
            <Faq items={pricingFaqs} />
          </Reveal>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
