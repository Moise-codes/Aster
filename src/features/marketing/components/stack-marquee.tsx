import { Marquee } from "@/components/effects/marquee";
import { Container } from "@/components/ui/section";

const stack = [
  ["TS", "TypeScript"], ["PY", "Python"], ["RS", "Rust"], ["GO", "Go"], ["JV", "Java"],
  ["KT", "Kotlin"], ["SW", "Swift"], ["C#", "C#"], ["RB", "Ruby"], ["PHP", "PHP"],
  ["SQL", "SQL"], ["⚛", "React"], ["N", "Next.js"], ["V", "Vue"], ["SV", "Svelte"],
  ["DK", "Docker"], ["TF", "Terraform"], ["DT", "Dart"],
] as const;

export function StackMarquee() {
  return (
    <section aria-label="Supported languages" className="py-14">
      <Container>
        <p className="text-center text-sm text-subtle">Fluent in the languages and frameworks you already ship</p>
      </Container>
      <Marquee className="mt-8" duration={50} gap={40}>
        {stack.map(([glyph, name]) => (
          <span key={name} className="flex items-center gap-2.5 text-[15px] font-medium tracking-tight text-muted">
            <span className="flex h-7 min-w-7 items-center justify-center rounded-lg border border-border bg-surface px-1.5 font-mono text-[10px] text-subtle">
              {glyph}
            </span>
            {name}
          </span>
        ))}
      </Marquee>
    </section>
  );
}
