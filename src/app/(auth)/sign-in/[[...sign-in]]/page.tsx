import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Aster studio.",
};

const SignInPage = () => {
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
        Aster Studio
      </div>
      <h1 className="mt-4 font-display text-[30px] font-medium leading-[1.12] tracking-[-0.02em]">
        Welcome back
      </h1>
      <p className="mt-2.5 max-w-sm text-[14px] leading-relaxed text-muted-foreground">
        Sign in to continue to your studio — your projects, conversations and
        preview environments are waiting.
      </p>

      <div className="mt-9">
        <SignIn
          routing="path"
          path="/sign-in"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/dashboard"
        />
      </div>
    </div>
  );
};

export default SignInPage;
