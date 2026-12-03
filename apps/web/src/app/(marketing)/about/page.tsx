import type { Metadata } from "next";

import Image from "next/image";

import { Reveal } from "@/components/effects/reveal";
import { ScrollZoom } from "@/components/effects/scroll-zoom";
import { CornerMarks } from "@/components/ui/frame";
import { Container, SectionHeading } from "@/components/ui/section";
import { CtaBand } from "@/features/marketing/components/cta-band";
import { GlobeSection } from "@/features/marketing/components/globe-section";
import { PageHero } from "@/features/marketing/components/page-hero";
import { site } from "@/lib/site";

import kigaliSunset from "../../../../public/images/kigali-sunset.jpg";

export const metadata: Metadata = {
  title: "About",
  description: "Why we are building Umuhanga, what the name means, and the principles behind it.",
};

const principles = [
  {
    title: "An expert, not an autopilot",
    body: "The agent plans, explains and asks before it acts. You stay the engineer; it raises the floor of every hour you spend.",
  },
  {
    title: "Yours to shape",
    body: "Layouts, themes, fonts and keymaps are first-class. A workshop should fit the person working in it.",
  },
  {
    title: "Honest by default",
    body: "We say what exists, what is in progress and what is planned. Our roadmap and changelog are public for a reason.",
  },
  {
    title: "Private where it matters",
    body: "Only the context a request needs is sent to a model, and your code is never used to train one.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={<>Craft deserves an <em>expert companion.</em></>}
        description="We are building the editor we always wanted: fast and familiar, shaped by the person using it, with an AI engineer that earns its place."
      />

      <section className="py-16 sm:py-24">
        <Container className="grid items-stretch gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal className="frame-corners">
            <CornerMarks />
            <figure className="relative h-full min-h-[380px] overflow-hidden rounded-[24px] border border-border">
              <ScrollZoom>
                <Image
                  src={kigaliSunset}
                  alt="Kigali's skyline at sunset"
                  fill
                  sizes="(min-width: 1024px) 600px, 100vw"
                  placeholder="blur"
                  className="object-cover object-[55%_60%]"
                />
              </ScrollZoom>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-7 sm:p-9">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">u·mu·ha·nga, Kinyarwanda</p>
                <p className="text-title mt-3 text-3xl text-white sm:text-4xl">
                  An expert. Someone <em className="text-[oklch(0.88_0.13_86)]">skilled at their craft.</em>
                </p>
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col justify-center gap-6 text-[17px] leading-relaxed text-muted">
            <p className="text-title text-3xl text-foreground sm:text-4xl">
              Make every developer more capable, <em className="text-accent-text">not less involved.</em>
            </p>
            <p>
              Software is written by people who care about getting it right. The tools around them keep getting more
              capable, and noisier. We think the best AI in an editor should behave like the best colleague you have
              worked with: it understands before it changes anything, shows its work, and leaves the decisions to you.
            </p>
            <p>
              Umuhanga is designed and engineered in {site.origin}. We are building it in the open, one honest release at a
              time, for developers everywhere, whether you are shipping your first app or your fiftieth.
            </p>
            <p className="text-foreground">That is the bar the name sets. We intend to meet it.</p>
          </Reveal>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionHeading title={<>What we will <em>not compromise on.</em></>} />
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.05} className="flex flex-col gap-3 bg-background p-8 sm:p-10">
                <span className="font-mono text-xs text-accent-text">0{i + 1}</span>
                <h3 className="text-xl font-medium tracking-tight text-foreground">{p.title}</h3>
                <p className="leading-relaxed text-muted">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <GlobeSection />

      <CtaBand />
    </>
  );
}
