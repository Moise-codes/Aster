import { ArrowRightIcon, DownloadIcon } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/effects/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

export function ClosingCta() {
  return (
    <section className="relative overflow-hidden pt-24 sm:pt-32">
      <Container>
        <Reveal className="relative overflow-hidden rounded-[2rem] border border-border-strong bg-surface px-6 py-16 text-center shadow-elevated sm:px-12 sm:py-24">
          <div aria-hidden="true" className="bg-imigongo pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative flex flex-col items-center">
            <h2 className="text-display text-gradient max-w-3xl text-4xl sm:text-6xl">Build with an expert beside you.</h2>
            <p className="mt-5 max-w-lg text-pretty text-base leading-relaxed text-muted sm:text-lg">
              Free during early access. Your settings, keymaps and projects come with you.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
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
          </div>
        </Reveal>
      </Container>
      <div aria-hidden="true" className="pointer-events-none mt-16 select-none overflow-hidden">
        <p className="translate-y-[18%] text-center text-[22vw] font-semibold leading-none tracking-[-0.07em] text-transparent [-webkit-text-stroke:1px_var(--border-strong)] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]">
          umuhanga
        </p>
      </div>
    </section>
  );
}
