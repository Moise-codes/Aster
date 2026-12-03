import Image from "next/image";

import { Reveal } from "@/components/effects/reveal";
import { ScrollZoom } from "@/components/effects/scroll-zoom";
import { CornerMarks } from "@/components/ui/frame";
import { Container } from "@/components/ui/section";

import kigaliHills from "../../../../public/images/kigali-hills.jpg";

const facts = [
  { value: "Web", label: "Available now", note: "Nothing to install" },
  { value: "3", label: "Desktop apps", note: "macOS, Windows and Linux" },
  { value: "1", label: "Workspace", note: "Projects and settings follow you" },
];

/** Where it's made, and where it runs: a full-width photograph of Kigali's hills. */
export function KigaliSection() {
  return (
    <section aria-labelledby="kigali-title" className="py-20 sm:py-28">
      <Container>
        <Reveal className="frame-corners relative">
          <CornerMarks />
          <div className="relative isolate overflow-hidden rounded-[28px] border border-border">
            <ScrollZoom className="-z-10" from={1.22} drift={60}>
              <Image
                src={kigaliHills}
                alt="Rooftops of Nyamirambo, Kigali, rolling out across green hills"
                fill
                sizes="(min-width: 1200px) 1150px, 100vw"
                placeholder="blur"
                className="object-cover object-[50%_45%] [filter:saturate(0.9)]"
              />
            </ScrollZoom>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />

            <div className="flex min-h-[520px] flex-col justify-between gap-16 p-7 sm:p-12 lg:min-h-[600px] lg:p-16">
              <div className="max-w-xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">Made in Kigali, Rwanda</p>
                <h2 id="kigali-title" className="text-title mt-5 text-4xl text-white sm:text-[3.4rem]">
                  Built on a thousand hills, <em className="text-[oklch(0.88_0.13_86)]">for everywhere.</em>
                </h2>
                <p className="mt-5 max-w-md text-pretty leading-relaxed text-white/75">
                  Start in the browser and pick up on the desktop. Your projects, settings and agent history come with
                  you, on any machine, in any timezone.
                </p>
              </div>

              <dl className="grid max-w-2xl grid-cols-3 divide-x divide-white/15 rounded-2xl border border-white/15 bg-black/30 backdrop-blur-md">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex flex-col gap-1 p-4 sm:p-5">
                    <dt className="order-2 text-[13px] text-white/85">{fact.label}</dt>
                    <dd className="order-1 text-3xl font-medium tracking-tight text-white sm:text-4xl">{fact.value}</dd>
                    <dd className="order-3 hidden text-[12px] text-white/55 sm:block">{fact.note}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
