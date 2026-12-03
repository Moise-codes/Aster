import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/effects/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

/** Closing band for inner pages: a two-line statement and the two primary actions. */
export function CtaBand() {
  return (
    <section className="border-t border-border py-20 sm:py-28">
      <Container className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
        <Reveal>
          <h2 className="text-display text-4xl sm:text-6xl">
            <span className="text-foreground">Your next editor.</span>
            <br />
            <span className="text-muted">
              An expert <em className="text-accent-text">at your side.</em>
            </span>
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col items-start gap-3 lg:items-end">
          <div className="flex flex-wrap gap-2">
            <Button asChild size="lg">
              <Link href="/sign-up">
                Start building free
                <ArrowRightIcon className="transition-transform group-hover/button:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/download">Desktop app</Link>
            </Button>
          </div>
          <p className="text-xs text-subtle">Free during early access. No credit card.</p>
        </Reveal>
      </Container>
    </section>
  );
}
