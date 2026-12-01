import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create your Aster account and start building.",
};

const SignUpPage = () => {
  if (
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    !process.env.CLERK_SECRET_KEY
  ) {
    return null;
  }

  return (
    <div className="animate-fade-up">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-mint">
        <span className="size-1.5 rounded-full bg-mint" />
        Get started
      </div>
      <h1 className="mt-4 font-display text-[30px] font-medium leading-[1.12] tracking-[-0.02em]">
        Create your account
      </h1>
      <p className="mt-2.5 max-w-sm text-[14px] leading-relaxed text-muted-foreground">
        One account for the studio, the agent and your deployments. Free to
        start — no credit card required.
      </p>

      <div className="mt-9">
        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/dashboard"
        />
      </div>
    </div>
  );
};

export default SignUpPage;
