import { Globe } from "@/components/effects/globe";
import { Reveal } from "@/components/effects/reveal";
import { Container, Eyebrow } from "@/components/ui/section";

const facts = [
  { value: "Web", label: "First", note: "Runs in any modern browser, nothing to install" },
  { value: "3", label: "Desktop targets", note: "macOS, Windows and Linux, on the roadmap" },
  { value: "1", label: "Workspace", note: "The same projects and settings on every device" },
];

export function GlobeSection() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <Reveal className="flex flex-col gap-6">
          <Eyebrow>Made in Kigali</Eyebrow>
          <h2 className="text-title text-gradient text-4xl sm:text-5xl">
            Built in the land of a thousand hills. Ready for every timezone.
          </h2>
          <p className="max-w-lg text-pretty text-base leading-relaxed text-muted sm:text-lg">
            Umuhanga is designed and engineered in Rwanda for developers everywhere. Start in the browser today; the
            desktop app picks up exactly where you left off when it lands.
          </p>
          <dl className="mt-4 grid grid-cols-3 divide-x divide-border border-y border-border">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1 px-4 py-5 first:pl-0">
                <dt className="sr-only">{fact.label}</dt>
                <dd className="text-3xl font-medium tracking-tight text-foreground sm:text-4xl">{fact.value}</dd>
                <dd className="text-sm text-foreground">{fact.label}</dd>
                <dd className="hidden text-xs leading-relaxed text-subtle sm:block">{fact.note}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.1} className="relative mx-auto w-full max-w-[620px]">
          <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-accent/10 blur-3xl" />
          <Globe className="relative" />
        </Reveal>
      </Container>
    </section>
  );
}
