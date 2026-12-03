import type { ReactNode } from "react";

import { Reveal } from "@/components/effects/reveal";
import { CornerMarks, SectionLabel } from "@/components/ui/frame";
import { Container } from "@/components/ui/section";
import { cn } from "@/lib/utils";

/**
 * The opening of every inner page: the same drafting frame as the home hero,
 * a small mono label, and a headline that can carry an <em> serif accent.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative isolate overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-40", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-y-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 border-x border-border" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-border" />
        <div className="absolute left-1/2 top-0 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-60 blur-2xl" />
      </div>
      <Container className="flex flex-col items-center text-center">
        <Reveal className="flex flex-col items-center gap-6">
          {eyebrow && <SectionLabel>{eyebrow}</SectionLabel>}
          <Reveal variant="text" delay={0.1} className="frame-corners px-4 py-4 sm:px-8 sm:py-6">
            <CornerMarks />
            <h1 className="text-display max-w-3xl text-[2.6rem] text-foreground sm:text-7xl">{title}</h1>
          </Reveal>
          {description && <p className="max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">{description}</p>}
          {children}
        </Reveal>
      </Container>
    </section>
  );
}
