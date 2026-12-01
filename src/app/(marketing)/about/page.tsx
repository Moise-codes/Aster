import type { Metadata } from "next";
import { GlobeIcon, HeartIcon, ZapIcon } from "lucide-react";

import { ClosingCta } from "@/features/marketing/components/closing-cta";
import { PageHero } from "@/features/marketing/components/page-hero";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Aster, an AI code studio that helps turn ideas into working software while keeping builders in control.",
};

const values = [
  {
    icon: ZapIcon,
    title: "People stay in control",
    body: "AI should make one person feel like a team, not make the team feel replaceable. We build tools that expand taste and judgment.",
  },
  {
    icon: HeartIcon,
    title: "Craft is non-negotiable",
    body: "Generated does not mean careless. Every surface is designed, every shortcut intentional, every diff reviewable.",
  },
  {
    icon: GlobeIcon,
    title: "Open doors",
    body: "Your code, your repo, your choice of model. No lock-in, no hostage data, no dark patterns in the export button.",
  },
];


const AboutPage = () => {
  return (
    <div className="overflow-x-clip">
      <PageHero
        eyebrow="About Aster"
        title={
          <>
            Building the future with{" "}
            <span className="font-editorial text-mint">human-centered</span> AI.
          </>
        }
        description="We build intuitive tools that help people work smarter, move faster and stay focused on what matters. Aster exists because the distance between an idea and working software is still too far."
      />

      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Why we exist
              </p>
              <h2 className="mt-4 max-w-md font-display text-[clamp(1.8rem,3.6vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                Software should feel like{" "}
                <span className="font-editorial text-muted-foreground">
                  thought made real.
                </span>
              </h2>
            </div>
            <div className="space-y-5 text-[15px] leading-relaxed text-muted-foreground">
              <p>
                Every builder knows the gap: the idea is clear in your head, but
                between that idea and a running product sit a hundred small
                chores. Environment setup. Boilerplate. A missed type. A build
                that fails for reasons unrelated to the thing you wanted to
                learn.
              </p>
              <p>
                Aster is designed to close that gap without hiding the code.
                Builders deserve to see each change, run the result, and decide
                what ships.
              </p>
              <p>
                The result is a studio that meets you at your level. Describe a
                product and get a scaffold. Point at a bug and get a fix. Or
                write every line yourself and let the agent handle the parts you
                would rather not think about.
              </p>
            </div>
          </div>

          <div className="mt-16 grid gap-4 sm:grid-cols-3">
            {values.map((value) => (
              <div
                key={value.title}
                className="rounded-3xl border border-border bg-secondary/50 p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-mint/[0.08] text-mint">
                  <value.icon className="size-[18px]" />
                </span>
                <h3 className="mt-5 font-display text-lg font-medium tracking-tight">
                  {value.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {value.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                The product
              </p>
              <h2 className="mt-4 max-w-lg font-display text-[clamp(1.8rem,3.6vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                Keep the work visible.{" "}
                <span className="font-editorial text-mint">Keep the choice yours.</span>
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Aster brings your editor, agent, terminal and live preview into
              one workspace. You can inspect each change, keep working directly
              in the code, and export your project when you are ready.
            </p>
          </div>
        </div>
      </section>

      <ClosingCta
        title="Build with us."
        description="Try the studio, tell us what feels slow, and help shape the next version of Aster."
      />
    </div>
  );
};

export default AboutPage;
