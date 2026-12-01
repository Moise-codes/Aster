"use client";

import { ClerkProvider } from "@clerk/nextjs";

const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export const clerkAppearance = {
  variables: {
    colorPrimary: "var(--mint)",
    colorBackground: "transparent",
    colorText: "var(--foreground)",
    colorTextSecondary: "var(--muted-foreground)",
    colorInputBackground: "var(--secondary)",
    colorInputText: "var(--foreground)",
    colorNeutral: "var(--foreground)",
    colorDanger: "var(--destructive)",
    colorSuccess: "var(--mint)",
    colorWarning: "var(--amber)",
    borderRadius: "12px",
    fontFamily: "var(--font-sans)",
    fontSize: "14px",
    fontWeight: {
      normal: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
  },
  elements: {
    rootBox: "w-full font-normal",
    cardBox: "w-full shadow-none border-0",
    card: "bg-transparent p-0 shadow-none",
    header: "hidden",
    headerTitle: "hidden",
    headerSubtitle: "hidden",
    socialButtonsBlockButton:
      "h-11 rounded-xl border border-border bg-secondary/60 text-foreground hover:bg-secondary",
    socialButtonsBlockButtonText: "text-[13px] font-medium",
    dividerLine: "bg-border",
    dividerText: "text-[10px] uppercase tracking-[0.18em] text-muted-foreground",
    formFieldLabel: "text-[13px] font-normal text-foreground/80",
    formFieldInput:
      "h-11 rounded-xl border border-border bg-secondary/50 text-[14px] text-foreground focus:border-mint/60 focus:ring-mint/20",
    formButtonPrimary:
      "h-11 rounded-xl bg-foreground text-[13px] font-medium text-background shadow-none hover:bg-foreground/85",
    footerActionText: "text-muted-foreground",
    footerActionLink: "text-mint hover:text-mint/80",
    identityPreviewText: "text-foreground",
    identityPreviewEditButton: "text-mint",
    formResendCodeLink: "text-mint",
    otpCodeFieldInput: "border-border bg-secondary text-foreground",
    alternativeMethodsBlockButton:
      "h-11 rounded-xl border border-border bg-secondary/60 text-foreground",
    badge: "bg-mint/10 text-mint border border-mint/20",
    footer: "bg-transparent",
  },
} as const;

export const AuthProvider = ({
  children,
  clerkConfigured,
}: {
  children: React.ReactNode;
  clerkConfigured: boolean;
}) => {
  if (!publishableKey || !clerkConfigured) {
    return (
      <div className="mx-auto w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Authentication is not configured</p>
        <p className="mt-2 leading-relaxed">
          Add{" "}
          <code className="rounded bg-secondary px-1.5 py-0.5 font-code text-[11px]">
            NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
          </code>{" "}
          and{" "}
          <code className="rounded bg-secondary px-1.5 py-0.5 font-code text-[11px]">
            CLERK_SECRET_KEY
          </code>{" "}
          to <code className="font-code text-[11px]">.env.local</code>, then
          restart the dev server.
        </p>
      </div>
    );
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      appearance={clerkAppearance}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
    >
      {children}
    </ClerkProvider>
  );
};
