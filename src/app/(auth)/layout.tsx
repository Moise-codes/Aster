import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { AsterLogo } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";

import { AuthProvider } from "@/features/auth/components/auth-provider";
import { AuthShowcase } from "@/features/auth/components/auth-showcase";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  const clerkConfigured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
  );

  return (
    <AuthProvider clerkConfigured={clerkConfigured}>
      <div className="relative grid min-h-dvh grid-cols-1 bg-background lg:h-dvh lg:grid-cols-[1fr_1.15fr] lg:overflow-hidden">
        {/* Form side */}
        <div className="relative flex flex-col px-5 py-5 sm:px-10 lg:min-h-0 lg:py-6">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-grid opacity-25 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-0 -z-10 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-mint/[0.08] blur-3xl"
          />

          <header className="flex items-center justify-between">
            <AsterLogo />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeftIcon className="size-3" />
                Back
              </Link>
            </div>
          </header>

          <main className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="mx-auto my-auto w-full max-w-[400px] px-1 py-8">
              {children}
            </div>
          </main>

          <footer className="mx-auto flex w-full max-w-[400px] flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground">
            <span>© {new Date().getFullYear()} Aster Labs, Inc.</span>
            <div className="flex items-center gap-3">
              <Link href="/legal/privacy-policy" className="hover:text-foreground">
                Privacy
              </Link>
              <Link href="/legal/terms-of-service" className="hover:text-foreground">
                Terms
              </Link>
              <Link href="/contact" className="hover:text-foreground">
                Support
              </Link>
            </div>
          </footer>
        </div>

        {/* Showcase side — fills the panel, no extra copy */}
        <aside className="relative hidden border-l border-border bg-secondary/40 p-6 sm:p-8 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:p-10 xl:p-12">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-dots opacity-40 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_30%,black,transparent)]"
          />
          <div
            aria-hidden="true"
            className="absolute -right-20 top-10 size-96 rounded-full bg-mint/10 blur-3xl"
          />

          <div className="relative min-h-0 flex-1">
            <AuthShowcase />
          </div>
        </aside>
      </div>
    </AuthProvider>
  );
};

export default AuthLayout;
