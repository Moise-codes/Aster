import type { Metadata } from "next";

import { Reveal } from "@/components/effects/reveal";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/section";
import { CtaBand } from "@/features/marketing/components/cta-band";
import { PageHero } from "@/features/marketing/components/page-hero";
import { site } from "@/lib/site";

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
        title="Craft deserves an expert companion."
        description="We are building the editor we always wanted: fast and familiar, shaped by the person using it, with an AI engineer that earns its place."
      />

      <section className="py-16 sm:py-24">
        <Container className="grid items-start gap-12 lg:grid-cols-2">
          <Reveal className="relative overflow-hidden rounded-3xl border border-border bg-surface p-8 sm:p-10">
            <div aria-hidden="true" className="bg-imigongo pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
            <div className="relative">
              <Eyebrow>The name</Eyebrow>
              <p className="mt-6 text-5xl font-semibold tracking-[-0.05em] text-foreground sm:text-6xl">umuhanga</p>
              <p className="mt-2 font-mono text-sm text-subtle">/{site.pronunciation}/ · noun · Kinyarwanda</p>
              <p className="mt-6 text-lg leading-relaxed text-muted">
                An expert. Someone so skilled at their craft that others seek them out. In Rwanda you would say it of a
                master builder, a gifted doctor, a teacher everyone remembers.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-6 text-[17px] leading-relaxed text-muted">
            <p>
              Software is written by people who care about getting it right. The tools around them keep getting more
              capable, and noisier. We think the best AI in an editor should behave like the best colleague you have
              worked with: it understands before it changes anything, shows its work, and leaves the decisions to you.
            </p>
            <p>
              Umuhanga is designed and engineered in {site.origin}. We are building it in the open, one honest release at a
              time, for developers everywhere — whether you are shipping your first app or your fiftieth.
            </p>
            <p className="text-foreground">That is the bar the name sets. We intend to meet it.</p>
          </Reveal>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionHeading eyebrow="Principles" title="What we will not compromise on." />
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

      <CtaBand />
    </>
  );
}
