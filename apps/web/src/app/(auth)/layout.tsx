import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { AuthShowcase } from "@/features/auth/components/auth-showcase";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="relative flex flex-col px-5 py-6 sm:px-10">
        <Link href="/" aria-label="Umuhanga home" className="w-fit rounded-full">
          <Logo />
        </Link>
        <main id="main" className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          {children}
        </main>
        <p className="text-center text-xs text-subtle lg:text-left">
          By continuing you agree to our{" "}
          <Link href="/legal/terms" className="text-muted underline underline-offset-4 hover:text-foreground">Terms</Link> and{" "}
          <Link href="/legal/privacy" className="text-muted underline underline-offset-4 hover:text-foreground">Privacy policy</Link>.
        </p>
      </div>
      <AuthShowcase />
    </div>
  );
}
