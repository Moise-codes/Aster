import type { Metadata } from "next";

import { Reveal } from "@/components/effects/reveal";
import { Container } from "@/components/ui/section";
import { CtaBand } from "@/features/marketing/components/cta-band";
import { PageHero } from "@/features/marketing/components/page-hero";
import { releases } from "@/features/marketing/data/changelog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Every Umuhanga release, newest first.",
};

const typeStyles = {
  new: "bg-accent-soft text-accent-text",
  improved: "bg-surface-3 text-foreground",
  fixed: "bg-success/10 text-success",
} as const;

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function ChangelogPage() {
  return (
    <>
      <PageHero eyebrow="Changelog" title={<>What&apos;s <em>new.</em></>} description="Every release, newest first. Small, honest notes about what changed." />
      <Container className="max-w-[960px] pb-24">
        {releases.map((release) => (
          <Reveal key={release.version} className="grid gap-6 border-t border-border py-12 md:grid-cols-[200px_1fr]">
            <div className="flex flex-col gap-2 md:sticky md:top-28 md:self-start">
              <span className="w-fit rounded-full border border-accent-line bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-accent-text">
                v{release.version}
              </span>
              <time dateTime={release.date} className="text-sm text-subtle">
                {formatDate(release.date)}
              </time>
            </div>
            <article>
              <h2 className="text-title text-3xl text-foreground">{release.title}</h2>
              <p className="mt-3 text-pretty leading-relaxed text-muted">{release.summary}</p>
              <ul className="mt-6 flex flex-col gap-3">
                {release.changes.map((change) => (
                  <li key={change.text} className="flex items-start gap-3 text-[15px] leading-relaxed text-muted">
                    <span className={cn("mt-0.5 w-[74px] shrink-0 rounded-md px-2 py-0.5 text-center text-[11px] font-medium capitalize", typeStyles[change.type])}>
                      {change.type}
                    </span>
                    {change.text}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </Container>
      <CtaBand />
    </>
  );
}
