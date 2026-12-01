"use client";

import {
  Authenticated,
  Unauthenticated,
  ConvexReactClient,
  AuthLoading,
} from "convex/react";
import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import Link from "next/link";
import { KeyRoundIcon, TerminalIcon } from "lucide-react";

import { AsterLogo, AsterMark } from "@/components/brand";
import { Button } from "@/components/ui/button";

import { UnauthenticatedView } from "@/features/auth/components/unauthenticated-view";
import { AuthLoadingView } from "@/features/auth/components/auth-loading-view";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

const convex = convexUrl ? new ConvexReactClient(convexUrl) : null;

const requiredEnv = [
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "NEXT_PUBLIC_CONVEX_URL",
  "ASTER_CONVEX_INTERNAL_KEY",
];

const SetupRequiredView = () => {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-grid opacity-20 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_40%,black,transparent)]"
      />
      <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-16">
        <AsterLogo className="mb-10" />
        <span className="flex size-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-mint">
          <KeyRoundIcon className="size-5" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-medium tracking-tight">
          Connect your workspace
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          The studio is built. Add your Clerk and Convex keys to{" "}
          <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-code text-[11px] text-white/70">
            .env.local
          </code>{" "}
          and restart the dev server to sign in and create projects.
        </p>

        <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0a0c0b]">
          <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            <TerminalIcon className="size-3.5" />
            Required environment
          </div>
          <div className="divide-y divide-white/[0.05]">
            {requiredEnv.map((key) => (
              <div
                key={key}
                className="flex items-center gap-2 px-4 py-2.5 font-code text-[11px] text-white/60"
              >
                <AsterMark className="size-3 text-mint/50" />
                {key}
                {key === "NEXT_PUBLIC_CONVEX_URL" && (
                  <span className="ml-auto text-[9px] text-white/25">
                    npx convex dev
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            asChild
            className="h-9 rounded-full bg-foreground px-4 text-[13px] text-background transition-colors hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Link href="/">Back to aster.dev</Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="h-9 rounded-full border border-border px-4 text-[13px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <a href="https://docs.convex.dev" target="_blank" rel="noreferrer">
              Convex quickstart
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
};

/**
 * Auth-gated shell for the private app routes (`/dashboard`, `/projects/[id]`).
 * Public marketing pages deliberately do not import this module.
 */
export const Providers = ({
  children,
  clerkConfigured,
}: {
  children: React.ReactNode;
  clerkConfigured: boolean;
}) => {
  if (!clerkKey || !clerkConfigured || !convex) {
    return <SetupRequiredView />;
  }

  return (
    <ClerkProvider publishableKey={clerkKey}>
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        <Authenticated>{children}</Authenticated>
        <Unauthenticated>
          <UnauthenticatedView />
        </Unauthenticated>
        <AuthLoading>
          <AuthLoadingView />
        </AuthLoading>
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
};
