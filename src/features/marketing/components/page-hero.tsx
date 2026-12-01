import { cn } from "@/lib/utils";
import { Reveal } from "@/features/marketing/components/reveal";

export const PageHero = ({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) => {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden border-b border-border pb-16 pt-32 sm:pb-20 sm:pt-40",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="hero-halo absolute inset-x-0 top-0 -z-10 h-[520px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-grid opacity-[0.28] [mask-image:radial-gradient(ellipse_50%_55%_at_50%_0%,black,transparent)]"
      />
      <Reveal className="mx-auto w-full max-w-6xl px-5 sm:px-8" y={16}>
        <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          <span aria-hidden="true" className="h-px w-6 bg-mint/70" />
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.4rem,6vw,4.8rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-balance">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-pretty text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </Reveal>
    </section>
  );
};
