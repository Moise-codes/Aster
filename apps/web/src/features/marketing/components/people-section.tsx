import Image from "next/image";

import { Reveal } from "@/components/effects/reveal";
import { ScrollZoom } from "@/components/effects/scroll-zoom";
import { Frame } from "@/components/ui/frame";
import { Container } from "@/components/ui/section";

import pairProgramming from "../../../../public/images/pair-programming.jpg";
import focusedDeveloper from "../../../../public/images/focused-developer.jpg";

const principles = [
  {
    n: "01",
    title: "It reads before it writes",
    body: "The agent opens the files that matter and tells you what it found before it proposes a single line.",
  },
  {
    n: "02",
    title: "Every change is a diff",
    body: "Proposals arrive file by file. Keep one, drop another, or ask for a different approach.",
  },
  {
    n: "03",
    title: "You make the call",
    body: "Nothing is written to your project until you accept it. Your name stays on the work.",
  },
];

/** Photography-led statement: the product exists to keep people in charge of their code. */
export function PeopleSection() {
  return (
    <section aria-labelledby="people-title" className="py-20 sm:py-28">
      <Container>
        <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <h2 id="people-title" className="text-title max-w-xl text-4xl text-foreground sm:text-[3.4rem]">
              Built for engineers who <em className="text-accent-text">still read the diff.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="max-w-md text-pretty leading-relaxed text-muted lg:justify-self-end">
              Umuhanga doesn&apos;t try to replace the people who build software. It does the reading, the typing and the
              test runs, so you can spend your attention on the decisions.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-[1.45fr_1fr]">
          <Reveal className="relative">
            <Frame bordered={false} className="h-full">
              <figure className="relative h-full min-h-[340px] overflow-hidden rounded-[22px] border border-border sm:min-h-[460px]">
                <ScrollZoom>
                  <Image
                    src={pairProgramming}
                    alt="Two engineers reviewing code together at a laptop"
                    fill
                    sizes="(min-width: 1024px) 680px, 100vw"
                    placeholder="blur"
                    className="object-cover object-[60%_40%] [filter:saturate(0.85)]"
                  />
                </ScrollZoom>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 sm:p-8">
                  <p className="max-w-sm text-[15px] leading-relaxed text-white/90">
                    &ldquo;Show me what you&apos;d change, and why.&rdquo; The question every good reviewer asks, and the
                    one Umuhanga answers first.
                  </p>
                </figcaption>
              </figure>
            </Frame>
          </Reveal>

          <div className="grid gap-4">
            <Reveal delay={0.08} className="relative min-h-[220px] overflow-hidden rounded-[22px] border border-border">
              <ScrollZoom from={1.25}>
                <Image
                  src={focusedDeveloper}
                  alt="An engineer working at a laptop"
                  fill
                  sizes="(min-width: 1024px) 460px, 100vw"
                  placeholder="blur"
                  className="object-cover object-[40%_30%] [filter:saturate(0.85)]"
                />
              </ScrollZoom>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </Reveal>
            <Reveal delay={0.12} className="rounded-[22px] border border-border bg-surface">
              <Reveal as="ol" variant="stagger" className="divide-y divide-border [--stagger-step:110ms]">
                {principles.map((p) => (
                  <li key={p.n} className="flex gap-5 p-5 sm:p-6">
                    <span className="font-mono text-[12px] text-accent-text">{p.n}</span>
                    <div>
                      <h3 className="text-[15.5px] font-medium tracking-tight text-foreground">{p.title}</h3>
                      <p className="mt-1 text-[14px] leading-relaxed text-muted">{p.body}</p>
                    </div>
                  </li>
                ))}
              </Reveal>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
