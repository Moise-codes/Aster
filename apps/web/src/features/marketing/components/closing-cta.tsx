import { ArrowRightIcon, DownloadIcon } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/effects/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

/**
 * The closing statement sits directly on the page: no card, no borders.
 * Its light is a set of radial gradients that fade to transparent before
 * any edge, so the section melts into the content above and the footer below.
 */
export function ClosingCta() {
  return (
    <section className="relative isolate overflow-hidden pt-28 sm:pt-40">
      <div aria-hidden="true" className="cta-glow pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[38%] h-[560px] w-[min(1100px,140%)] -translate-x-1/2 -translate-y-1/2 rounded-full cta-glow-wide" />
        <div className="absolute left-1/2 top-[30%] h-[320px] w-[min(640px,90%)] -translate-x-1/2 -translate-y-1/2 rounded-full cta-glow-core" />
        <div className="light-beams absolute inset-x-0 top-0 h-full opacity-70 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_35%,black,transparent)]" />
        <div className="bg-noise absolute inset-0" />
      </div>

      <Container>
        <Reveal className="flex flex-col items-center text-center">
          <h2 className="text-display text-gradient max-w-3xl text-5xl sm:text-7xl">
            Build with an expert <span className="text-gold">beside you.</span>
          </h2>
          <p className="mt-6 max-w-lg text-pretty text-base leading-relaxed text-muted sm:text-lg">
            Free during early access. Your settings, keymaps and projects come with you.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/sign-up">
                Start building free
                <ArrowRightIcon className="transition-transform group-hover/button:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/download">
                <DownloadIcon />
                Desktop app
              </Link>
            </Button>
          </div>
        </Reveal>
      </Container>

      <div aria-hidden="true" className="pointer-events-none mt-20 select-none overflow-hidden sm:mt-28">
        <p className="translate-y-[16%] bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_14%,transparent),transparent_85%)] bg-clip-text text-center text-[22vw] font-semibold leading-none tracking-[-0.07em] text-transparent">
          umuhanga
        </p>
      </div>
    </section>
  );
}
