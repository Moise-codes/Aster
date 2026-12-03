"use client";

import { ArrowRightIcon, DownloadIcon } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useRef, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { CornerMarks } from "@/components/ui/frame";
import { ProductWindow } from "@/features/marketing/components/product-window";
import { site } from "@/lib/site";

import kigaliSunset from "../../../../public/images/kigali-sunset.jpg";

/**
 * The opening frame: a drafted headline block, then the editor itself resting
 * on a photograph of Kigali at dusk, where Umuhanga is made.
 */
export function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // The window starts tilted back and enlarged, then straightens and settles as the page scrolls.
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "start 0.2"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 38, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.08, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -70, 0]);
  const glow = useTransform(scrollYProgress, [0, 1], [0.2, 1]);
  // The photograph behind it eases back from a close crop.
  const photoScale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.25, 1]);
  const photoY = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -60, 0]);

  return (
    <section className="relative isolate overflow-hidden pt-28 sm:pt-32">
      {/* Drafting grid: the container's edges continue as hairlines through the hero. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-y-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 border-x border-border" />
        <div className="absolute left-1/2 top-0 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-70 blur-2xl" />
      </div>

      <div className="mx-auto flex max-w-[1200px] flex-col items-center px-4 text-center sm:px-6">
        <Link
          href="/roadmap"
          className="animate-fade-up group inline-flex items-center gap-2.5 rounded-full border border-border-strong bg-surface/60 py-1 pl-3 pr-2.5 text-[12.5px] text-muted backdrop-blur transition-colors hover:border-accent-line hover:text-foreground"
        >
          <span className="size-1.5 rounded-full bg-accent shadow-[0_0_0_3px_var(--accent-soft)]" aria-hidden="true" />
          {site.stage}, made in Kigali
          <span className="h-3 w-px bg-border-strong" aria-hidden="true" />
          <span className="inline-flex items-center gap-1 text-foreground">
            Roadmap
            <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <div className="frame-corners mt-9 px-4 py-6 sm:px-10 sm:py-8">
          <CornerMarks />
          <h1 className="text-display max-w-4xl text-[2.7rem] text-foreground sm:text-7xl lg:text-[5.6rem]">
            {["The", "expert", "engineer"].map((word, i) => (
              <Fragment key={word}>
                <span className="word-rise" style={{ "--w": i } as CSSProperties}>
                  {word}
                </span>{" "}
              </Fragment>
            ))}
            <em className="text-accent-text">
              {["in", "your", "editor."].map((word, i) => (
                <Fragment key={word}>
                  <span className="word-rise" style={{ "--w": i + 3 } as CSSProperties}>
                    {word}
                  </span>
                  {i < 2 ? " " : null}
                </Fragment>
              ))}
            </em>
          </h1>
        </div>

        <p
          style={{ animationDelay: "180ms" }}
          className="animate-fade-up mt-7 max-w-[34rem] text-pretty text-base leading-relaxed text-muted sm:text-lg"
        >
          A code editor with an engineer built in. It reads your project, proposes a plan, writes the change and runs
          your tests, and nothing lands until you have reviewed it.
        </p>

        <div style={{ animationDelay: "260ms" }} className="animate-fade-up mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/sign-up">
              Start building free
              <ArrowRightIcon className="transition-transform group-hover/button:translate-x-0.5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/download">
              <DownloadIcon />
              Get the desktop app
            </Link>
          </Button>
        </div>
        <p style={{ animationDelay: "360ms" }} className="animate-fade-up mt-5 text-[12.5px] text-subtle">
          Free during early access. Browser, macOS, Windows and Linux.
        </p>
      </div>

      <div ref={stageRef} className="relative mt-16 sm:mt-20">
        {/* The photograph sits behind the lower half of the window and fades into the page. */}
        <motion.div style={{ y: photoY }} aria-hidden="true" className="absolute inset-x-0 top-[38%] bottom-0 -z-10 overflow-hidden">
          <motion.div style={{ scale: photoScale }} className="absolute inset-0 will-change-transform">
          <Image
            src={kigaliSunset}
            alt=""
            fill
            priority
            sizes="100vw"
            placeholder="blur"
            className="object-cover object-[50%_62%] opacity-90 [filter:saturate(0.9)_contrast(1.05)]"
          />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/20 to-background" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--background)_95%)]" />
        </motion.div>

        <div className="px-3 [perspective:1200px] sm:px-6">
          <motion.div style={{ rotateX, scale, y, transformOrigin: "50% 100%" }} className="relative mx-auto max-w-[1120px] will-change-transform">
            {/* A gold rim light that brightens as the window comes upright. */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: glow }}
              className="absolute -inset-px rounded-[21px] bg-[linear-gradient(180deg,var(--accent-line),transparent_35%)]"
            />
            <div className="relative rounded-[20px] border border-border-strong bg-surface/40 p-1.5 shadow-[0_40px_120px_-30px_oklch(0_0_0/0.75)] backdrop-blur-sm sm:p-2">
              <ProductWindow />
            </div>
          </motion.div>
        </div>

        <div className="mx-auto mt-6 flex max-w-[1120px] items-center justify-between px-4 pb-4 text-[11.5px] text-subtle sm:px-6">
          <span className="font-mono uppercase tracking-[0.14em]">Kigali, at dusk</span>
          <span className="hidden font-mono uppercase tracking-[0.14em] sm:inline">1.9441° S, 30.0619° E</span>
        </div>
      </div>
    </section>
  );
}
