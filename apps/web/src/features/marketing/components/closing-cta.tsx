import { ArrowRightIcon, DownloadIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/effects/reveal";
import { Button } from "@/components/ui/button";
import { CornerMarks } from "@/components/ui/frame";
import { Container } from "@/components/ui/section";

import nightDesk from "../../../../public/images/night-desk.jpg";

/** The last invitation: a framed card lit by a desk lamp, then the wordmark set into the page. */
export function ClosingCta() {
  return (
    <section className="relative pt-20 sm:pt-28">
      <Container>
        <Reveal className="frame-corners">
          <CornerMarks />
          <div className="relative isolate overflow-hidden rounded-[28px] border border-border-strong">
            <Image
              src={nightDesk}
              alt=""
              fill
              sizes="(min-width: 1200px) 1150px, 100vw"
              placeholder="blur"
              className="-z-10 object-cover object-[50%_55%] opacity-60"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_100%,transparent_10%,var(--background)_75%)]" />
            <div className="absolute inset-0 -z-10 bg-background/40" />

            <div className="flex flex-col items-center px-6 py-20 text-center sm:py-28">
              <h2 className="text-display max-w-3xl text-[2.6rem] text-foreground sm:text-7xl">
                Build with an expert <em className="text-accent-text">beside you.</em>
              </h2>
              <p className="mt-6 max-w-md text-pretty text-base leading-relaxed text-muted sm:text-lg">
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
            </div>
          </div>
        </Reveal>
      </Container>

      <div aria-hidden="true" className="pointer-events-none mt-16 select-none overflow-hidden sm:mt-24">
        <p className="translate-y-[18%] bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_12%,transparent),transparent_85%)] bg-clip-text text-center text-[22vw] font-semibold leading-none tracking-[-0.07em] text-transparent">
          umuhanga
        </p>
      </div>
    </section>
  );
}
