import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/features/marketing/components/reveal";

export const ClosingCta = ({
  title = (
    <>
      Start with an idea. Work it into{" "}
      <span className="font-editorial text-mint">code.</span>
    </>
  ),
  description = "Edit project files, use the terminal and check a preview in one workspace. Ask the agent for help with file changes.",
}: {
  title?: React.ReactNode;
  description?: string;
}) => {
  return (
    <section className="relative py-16 sm:py-20">
      <Reveal className="mx-auto max-w-3xl px-5 text-center sm:px-8">
        <h2 className="font-display text-[clamp(1.7rem,3.5vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.035em]">
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          {description}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            asChild
            className="h-11 w-full rounded-full bg-mint px-6 text-[13px] font-medium text-mint-contrast hover:bg-mint/85 sm:w-auto"
          >
            <Link href="/dashboard">
              Start building
              <ArrowRightIcon className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="h-11 w-full rounded-full border border-border px-6 text-[13px] text-foreground/75 hover:bg-secondary/50 hover:text-foreground sm:w-auto"
          >
            <Link href="/contact">
              Talk to us
              <ArrowUpRightIcon className="size-3.5" />
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
};
