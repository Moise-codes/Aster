import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { AsterMark } from "@/components/brand";
import { Button } from "@/components/ui/button";

export const UnauthenticatedView = () => {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background px-5">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_55%_55%_at_50%_50%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mint/[0.08] blur-3xl"
      />

      <div className="relative w-full max-w-md rounded-3xl border border-border bg-card/90 p-8 text-center shadow-2xl backdrop-blur-xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3" />
          aster.dev
        </Link>

        <div className="mt-8 flex justify-center">
          <span className="relative flex size-14 items-center justify-center rounded-2xl border border-border bg-secondary">
            <span className="absolute inset-0 rounded-2xl bg-mint/10 blur-lg" />
            <AsterMark className="relative size-8" />
          </span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-medium tracking-tight">
          Sign in to your studio
        </h1>
        <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
          Your projects, conversations and preview environments are waiting.
          New here? An account is created automatically.
        </p>

        <Button
          asChild
          className="mt-7 h-11 w-full rounded-full bg-foreground text-[13px] font-medium text-background hover:bg-foreground/85"
        >
          <Link href="/sign-in">
            <AsterMark className="size-4" />
            Continue to Aster
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </Button>

        <Button
          asChild
          variant="ghost"
          className="mt-2 h-10 w-full rounded-full text-[12px] text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <Link href="/sign-up">Create an account</Link>
        </Button>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
          <span className="size-1 rounded-full bg-mint" />
          Private by default · Export to GitHub anytime
        </div>
      </div>
    </div>
  );
};
