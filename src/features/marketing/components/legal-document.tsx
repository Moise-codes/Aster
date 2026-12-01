import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export const LegalDocument = ({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) => {
  return (
    <div className="relative overflow-x-clip pb-20 pt-32 sm:pt-40">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_50%_50%_at_50%_-10%,rgba(126,234,155,0.08),transparent_70%)]"
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3" />
          Back to Aster
        </Link>
        <p className="mt-10 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1] tracking-[-0.04em]">
          {title}
        </h1>
        <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Last updated {updated}
        </p>
        <p className="mt-8 max-w-3xl border-l-2 border-mint/30 pl-5 text-[15px] leading-relaxed text-muted-foreground">
          {intro}
        </p>

        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                On this page
              </p>
              <nav className="mt-4 space-y-2 border-l border-border pl-4">
                {sections.map((section, index) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block text-[12px] leading-snug text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span className="mr-1.5 font-code text-[10px] text-muted-foreground/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.title}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <div className="max-w-3xl space-y-12">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-28"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-code text-[10px] text-mint/50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-display text-xl font-medium tracking-tight sm:text-2xl">
                    {section.title}
                  </h2>
                </div>
                <div className="mt-4 space-y-4 text-[14px] leading-relaxed text-muted-foreground">
                  {section.paragraphs?.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-2.5">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5">
                          <span className="mt-2 size-1 shrink-0 rounded-full bg-mint/50" />
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}

            <div className="rounded-2xl border border-border bg-secondary/50 p-5 text-[13px] leading-relaxed text-muted-foreground">
              Questions about this document? Email{" "}
              <a
                href="mailto:legal@aster.dev"
                className="text-foreground/80 underline decoration-white/20 underline-offset-4 hover:text-mint"
              >
                legal@aster.dev
              </a>{" "}
              and we will route it to a human.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
