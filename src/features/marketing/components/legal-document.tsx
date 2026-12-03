import type { ReactNode } from "react";

import { Container } from "@/components/ui/section";
import { PageHero } from "@/features/marketing/components/page-hero";

export type LegalSection = { id: string; title: string; body: ReactNode };

export function LegalDocument({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} description={`Last updated ${updated}`} />
      <Container className="grid max-w-[1040px] gap-12 pb-28 lg:grid-cols-[220px_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-28 flex flex-col gap-2 border-l border-border pl-4 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-subtle transition-colors hover:text-foreground">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <article className="flex flex-col gap-10 text-[15.5px] leading-relaxed text-muted [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground [&_ul]:mt-3 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
          <div className="rounded-2xl border border-accent-line bg-accent-soft px-5 py-4 text-sm text-foreground">{intro}</div>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">{s.title}</h2>
              {s.body}
            </section>
          ))}
        </article>
      </Container>
    </>
  );
}
