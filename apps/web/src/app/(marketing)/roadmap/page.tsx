import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/effects/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { CtaBand } from "@/features/marketing/components/cta-band";
import { PageHero } from "@/features/marketing/components/page-hero";
import { roadmap, type Status } from "@/features/marketing/data/roadmap";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Roadmap",
  description: "What we have shipped, what we are building now, and what comes next.",
};

const labels: Record<Status, string> = { shipped: "Shipped", "in-progress": "In progress", planned: "Planned" };

function StatusPill({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px]",
        status === "shipped" && "bg-success/10 text-success",
        status === "in-progress" && "bg-accent-soft text-accent-text",
        status === "planned" && "border border-border text-subtle",
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "shipped" && "bg-success",
          status === "in-progress" && "animate-pulse bg-accent",
          status === "planned" && "bg-faint",
        )}
      />
      {labels[status]}
    </span>
  );
}

export default function RoadmapPage() {
  const counts = roadmap.flatMap((g) => g.items).reduce<Record<Status, number>>(
    (acc, item) => ({ ...acc, [item.status]: acc[item.status] + 1 }),
    { shipped: 0, "in-progress": 0, planned: 0 },
  );

  return (
    <>
      <PageHero
        eyebrow="Roadmap"
        title={<>Built <em>in the open.</em></>}
        description="What we have shipped, what we are building now, and what comes next. Tell us what matters to you."
      >
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {(Object.keys(labels) as Status[]).map((s) => (
            <span key={s} className="rounded-full border border-border bg-surface/70 px-3 py-1 text-xs text-muted">
              {labels[s]} · <span className="text-foreground tabular-nums">{counts[s]}</span>
            </span>
          ))}
        </div>
      </PageHero>

      <Container className="max-w-[960px] pb-24">
        {roadmap.map((group) => (
          <Reveal key={group.area} className="grid gap-6 border-t border-border py-12 md:grid-cols-[220px_1fr]">
            <h2 className="text-2xl font-medium tracking-[-0.03em] text-foreground">{group.area}</h2>
            <ul className="flex flex-col divide-y divide-border">
              {group.items.map((item) => (
                <li key={item.title} className="flex items-start justify-between gap-6 py-4 first:pt-0">
                  <div>
                    <h3 className="text-[15.5px] font-medium text-foreground">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
                  </div>
                  <StatusPill status={item.status} />
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
        <Reveal className="flex flex-col items-center gap-4 border-t border-border pt-16 text-center">
          <h2 className="text-title text-3xl sm:text-4xl">Something missing?</h2>
          <p className="max-w-md text-muted">Tell us what you would build with Umuhanga, and what would make you switch.</p>
          <Button asChild variant="secondary">
            <Link href="/contact?topic=feedback">Send feedback</Link>
          </Button>
        </Reveal>
      </Container>

      <CtaBand />
    </>
  );
}
