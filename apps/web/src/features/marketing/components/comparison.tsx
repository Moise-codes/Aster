import { CheckIcon, MinusIcon } from "lucide-react";

import { LogoMark } from "@/components/brand/logo";
import { Reveal } from "@/components/effects/reveal";
import { Container, SectionHeading } from "@/components/ui/section";

/**
 * How Umuhanga's approach differs from line-by-line completion tools.
 * Compared against a category, never against a named product.
 */
const rows: [string, string][] = [
  ["Reads the files involved before proposing anything", "Guesses from the lines around your cursor"],
  ["Shows a plan you can edit before work starts", "Starts typing straight away"],
  ["Changes arrive as reviewable diffs, file by file", "Suggestions land inline as you type"],
  ["Runs your tests in a real terminal and fixes what fails", "Leaves checking the result to you"],
  ["Editor, terminal, preview and GitHub in one place", "One more extension inside another editor"],
  ["Bring your own Anthropic key, stored encrypted", "Locked to the vendor's models and billing"],
];

export function Comparison() {
  return (
    <section aria-labelledby="compare-title" className="py-20 sm:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            title={
              <span id="compare-title">
                An engineer, not <em>autocomplete.</em>
              </span>
            }
            description="Completion tools finish your line. Umuhanga takes on the whole task, and shows its work."
          />
        </Reveal>

        <Reveal delay={0.08} className="mx-auto mt-14 max-w-[920px]">
          <div className="overflow-hidden rounded-[22px] border border-border bg-surface">
            <div className="grid grid-cols-2 border-b border-border">
              <div className="flex items-center gap-2.5 bg-accent-soft/40 px-5 py-4 sm:px-7">
                <LogoMark className="size-6" />
                <span className="text-[15px] font-semibold tracking-tight text-foreground">Umuhanga</span>
              </div>
              <div className="flex items-center px-5 py-4 text-[15px] font-medium tracking-tight text-muted sm:px-7">
                Completion tools
              </div>
            </div>
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">Umuhanga compared with code completion tools</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Umuhanga</th>
                  <th scope="col">Completion tools</th>
                </tr>
              </thead>
              <Reveal as="tbody" variant="stagger" className="[--stagger-step:80ms]">
                {rows.map(([ours, theirs]) => (
                  <tr key={ours} className="border-b border-border last:border-b-0">
                    <td className="bg-accent-soft/40 px-5 py-4 align-top sm:px-7">
                      <span className="flex gap-3 text-[14px] leading-relaxed text-foreground">
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-accent-text" aria-label="Yes" />
                        {ours}
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top sm:px-7">
                      <span className="flex gap-3 text-[14px] leading-relaxed text-subtle">
                        <MinusIcon className="mt-0.5 size-4 shrink-0 text-faint" aria-hidden="true" />
                        {theirs}
                      </span>
                    </td>
                  </tr>
                ))}
              </Reveal>
            </table>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
