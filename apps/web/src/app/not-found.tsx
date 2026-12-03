import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden"><div className="aurora aurora-a" /><div className="bg-noise absolute inset-0" /></div>
      <Link href="/" className="absolute left-5 top-5">
        <Logo />
      </Link>
      <p className="relative font-mono text-sm text-accent-text">404</p>
      <h1 className="text-display text-gradient relative mt-4 text-5xl sm:text-7xl">This page wandered off.</h1>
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
