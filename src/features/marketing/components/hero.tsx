"use client";

import { ArrowRightIcon, DownloadIcon, GlobeIcon } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { ProductWindow } from "@/features/marketing/components/product-window";
import { site } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "start 0.25"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 22, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.9, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 40, 0]);

  return (
    <section className="relative isolate overflow-hidden pt-32 sm:pt-40">
      {/* Background: engineering grid, gold dawn light, horizon line */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid mask-radial absolute inset-0 opacity-60" />
        <div className="absolute left-1/2 top-[-280px] h-[620px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] blur-2xl" />
        <div className="absolute left-1/2 top-0 h-[420px] w-px -translate-x-1/2 bg-gradient-to-b from-accent/0 via-accent/60 to-accent/0" />
      </div>

      <Container className="flex flex-col items-center text-center">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
          <Link
            href="/changelog"
            className="group inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface/70 py-1 pl-1 pr-3 text-xs text-muted backdrop-blur transition-colors hover:border-accent-line hover:text-foreground"
          >
            <span className="rounded-full bg-accent px-2 py-0.5 text-[10.5px] font-semibold text-accent-foreground">
              New
            </span>
            Agent 1.0 plans, edits, runs and checks its own work
            <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, delay: 0.08, ease }}
          className="text-display text-gradient mt-7 max-w-4xl text-[2.9rem] sm:text-7xl lg:text-[5.4rem]"
        >
          The expert engineer <span className="text-gold">in your editor.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18, ease }}
          className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg"
        >
          A code editor you can shape like your own workshop, with an agent that plans, writes, runs and reviews code
          beside you. In the browser and on your desktop.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.26, ease }}
          className="mt-9 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Button asChild size="lg">
            <Link href="/download">
              <DownloadIcon />
              Download for desktop
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/sign-up">
              <GlobeIcon />
              Open in browser
            </Link>
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-5 font-mono text-[11px] text-subtle"
        >
          macOS · Windows · Linux · Web — free to start
        </motion.p>
      </Container>

      <div ref={stageRef} className="relative mt-16 px-3 [perspective:1600px] sm:mt-20 sm:px-6">
        <motion.div
          style={{ rotateX, scale, y, transformOrigin: "50% 0%" }}
          className="mx-auto max-w-[1200px]"
        >
          <div className="border-beam rounded-2xl">
            <ProductWindow />
          </div>
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent"
        />
      </div>

      <Container className="mt-6 pb-4 text-center">
        <p className="text-xs text-subtle">
          <span className="italic text-muted">umuhanga</span> /{site.pronunciation}/ · {site.meaning}
        </p>
      </Container>
    </section>
  );
}
