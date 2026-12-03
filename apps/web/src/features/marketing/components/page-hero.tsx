import type { ReactNode } from "react";

import { Reveal } from "@/components/effects/reveal";
import { Container, Eyebrow } from "@/components/ui/section";
import { cn } from "@/lib/utils";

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
    <section className={cn("relative isolate overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="aurora aurora-a opacity-70" />
        <div className="light-beams absolute inset-x-0 top-0 h-[520px]" />
        <div className="bg-noise absolute inset-0" />
      </div>
      <Container className="flex flex-col items-center text-center">
        <Reveal className="flex flex-col items-center gap-5">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className="text-display text-gradient max-w-3xl text-5xl sm:text-7xl">{title}</h1>
          {description && <p className="max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">{description}</p>}
          {children}
        </Reveal>
      </Container>
    </section>
  );
}
