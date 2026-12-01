import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRightIcon, CircleCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ClosingCta } from "@/features/marketing/components/closing-cta";
import { Faq } from "@/features/marketing/components/faq";
import { defaultFaqs } from "@/features/marketing/data/faqs";
import { PageHero } from "@/features/marketing/components/page-hero";
import { PricingPlans } from "@/features/marketing/components/pricing-plans";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Start free. Upgrade when the agent becomes part of how you build. Simple Aster pricing for solo builders and teams.",
};

const guarantees = [
  "14-day Studio trial, no card required",
  "Change or cancel in one click",
  "AI usage caps you control",
];

const PricingPage = () => {
  return (
    <div className="overflow-x-clip">
      <PageHero
        eyebrow="Pricing"
        title={
          <>
            Simple plans,{" "}
            <span className="font-editorial text-mint">serious</span> impact.
          </>
        }
        description="From a first side project to a product team that ships every day, find a plan that fits. Every plan includes the editor, the preview and your code."
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {guarantees.map((item) => (
            <span
              key={item}
              className="flex items-center gap-2 text-[12px] text-muted-foreground"
            >
              <CircleCheckIcon className="size-3.5 text-mint" />
              {item}
            </span>
          ))}
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <PricingPlans />
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40 py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Built around your workflow
            </p>
            <h2 className="mt-5 max-w-lg font-display text-[clamp(1.5rem,2.6vw,2.2rem)] font-medium leading-[1.2] tracking-[-0.02em] text-foreground/90">
              Start with an idea. Add more room as your projects and team grow.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
              Every plan starts with the same core studio. Choose the capacity
              and collaboration features that fit the way you build today.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "Free forever plan",
                body: "Three projects and the full editor. Enough to decide whether Aster belongs in your workflow.",
              },
              {
                title: "Student & OSS discount",
                body: "50% off Studio for students and maintainers of open-source projects. Just email us.",
              },
              {
                title: "Bring your own key",
                body: "On Studio and Atelier you can connect your own Anthropic or Google key and pay providers directly.",
              },
              {
                title: "Invoices & security review",
                body: "Annual invoicing, DPA and security questionnaires are available on Atelier.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-secondary/50 p-5"
              >
                <h3 className="text-[13px] font-medium">{item.title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
            <div className="sm:col-span-2">
              <Button
                asChild
                variant="ghost"
                className="h-10 rounded-full border border-border px-5 text-[12px] text-foreground/75 hover:bg-secondary/50 hover:text-foreground"
              >
                <Link href="/contact">
                  Ask about discounts and invoices
                  <ArrowUpRightIcon className="size-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              FAQ
            </p>
            <h2 className="mt-4 max-w-xs font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.03em]">
              Before you{" "}
              <span className="font-editorial text-muted-foreground">commit.</span>
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Questions about billing, models or data? We answer all of them.
            </p>
          </div>
          <Faq items={defaultFaqs.slice(2)} />
        </div>
      </section>

      <ClosingCta />
    </div>
  );
};

export default PricingPage;
