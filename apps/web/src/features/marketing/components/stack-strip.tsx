import { Container } from "@/components/ui/section";

/** Languages and frameworks the editor highlights and the agent works in. No borrowed customer logos. */
const stack = ["TypeScript", "JavaScript", "Python", "React", "Next.js", "Node.js", "HTML", "CSS", "Markdown", "JSON"];

export function StackStrip() {
  return (
    <section aria-label="Languages Umuhanga works with" className="py-14 sm:py-16">
      <Container className="flex flex-col items-center gap-7">
        <p className="text-center text-[13px] text-subtle">
          Reads, writes and runs the languages you <em className="serif-accent text-[1.15em] text-muted">already ship</em>
        </p>
        <div className="mask-fade-x relative w-full overflow-hidden">
          <ul className="flex w-max animate-marquee items-center gap-12 [--marquee-duration:38s] [--marquee-gap:3rem] hover:[animation-play-state:paused] motion-reduce:animate-none">
            {[...stack, ...stack].map((name, i) => (
              <li
                key={i}
                aria-hidden={i >= stack.length}
                className="whitespace-nowrap text-[22px] font-semibold tracking-[-0.04em] text-faint transition-colors hover:text-muted"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
