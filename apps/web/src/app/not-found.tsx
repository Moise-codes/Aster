import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { CornerMarks } from "@/components/ui/frame";

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-y-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 border-x border-border" />
        <div className="absolute left-1/2 top-1/3 h-[420px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] blur-2xl" />
      </div>
      <Link href="/" className="absolute left-5 top-5">
        <Logo />
      </Link>
      <p className="relative font-mono text-sm text-accent-text">404</p>
      <div className="frame-corners relative mt-4 px-6 py-4 sm:px-10">
        <CornerMarks />
        <h1 className="text-display text-5xl text-foreground sm:text-7xl">
          This page <em className="text-accent-text">wandered off.</em>
        </h1>
      </div>
      <p className="relative mt-5 max-w-md text-muted">
        Even experts take a wrong turn. The page you were looking for doesn&apos;t exist or has moved.
      </p>
      <div className="relative mt-8 flex gap-2">
        <Button asChild>
          <Link href="/">Back home</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/changelog">What&apos;s new</Link>
        </Button>
      </div>
    </main>
  );
}
