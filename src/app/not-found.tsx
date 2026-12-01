import Link from "next/link";
import { ArrowLeftIcon, ArrowUpRightIcon } from "lucide-react";

import { AsterLogo, AsterMark } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[640px] bg-[radial-gradient(ellipse_50%_50%_at_50%_0%,rgba(126,234,155,0.10),transparent_70%)]"
      />
      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <AsterLogo />
          <Button
            asChild
            variant="ghost"
            className="h-9 rounded-full border border-border px-4 text-[12px] text-foreground/70 hover:bg-secondary/50 hover:text-foreground"
          >
            <Link href="/dashboard">Open studio</Link>
          </Button>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
          <div className="relative">
            <p className="select-none font-display text-[clamp(7rem,22vw,16rem)] font-semibold leading-none tracking-[-0.08em] text-foreground/[0.06]">
              404
            </p>
            <span className="absolute inset-0 flex items-center justify-center">
              <AsterMark className="size-16 text-foreground/70 sm:size-20" />
            </span>
          </div>
          <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-mint/70">
            Page not found
          </p>
          <h1 className="mt-4 max-w-lg font-display text-3xl font-medium tracking-tight sm:text-4xl">
            This one never made it{" "}
            <span className="font-editorial text-muted-foreground">to production.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            The link may be old, the project may have been renamed, or the route
            simply does not exist. The studio is still where you left it.
          </p>
          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <Button
              asChild
              className="h-10 rounded-full bg-foreground px-5 text-[14px] text-background transition-colors hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Link href="/">
                <ArrowLeftIcon className="size-3.5" />
                Back home
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="h-10 rounded-full border border-border px-5 text-[13px] text-foreground/75 hover:bg-secondary/50 hover:text-foreground"
            >
              <Link href="/contact">
                Report a broken link
                <ArrowUpRightIcon className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
