"use client";

import { LoaderIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input, isEmail } from "@/components/ui/field";
import { SocialButtons } from "@/features/auth/components/social-buttons";
import { PasswordInput } from "@/features/auth/components/password-input";
import { ApiError, signIn } from "@/lib/api";
import { useSession } from "@/stores/session";

/** Messages for errors the OAuth callback reports in the URL. */
function oauthError(code: string | null) {
  if (!code) return "";
  if (/account_not_linked/i.test(code)) return "That email already has an account. Sign in with your password, then connect the provider in Settings.";
  if (/access_denied/i.test(code)) return "Sign-in was cancelled.";
  return "We couldn't sign you in with that provider. Please try again.";
}

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setUser = useSession((s) => s.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState(() => oauthError(params.get("error")));
  const safeNext = params.get("next")?.startsWith("/") && !params.get("next")?.startsWith("//") ? params.get("next")! : "/dashboard";

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setPending(true);
    let user;
    try {
      user = await signIn({ email, password });
    } catch (error) {
      setPending(false);
      setFormError(error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
      return;
    }
    setUser(user);
    router.push(safeNext);
  };

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-title text-3xl text-foreground">Welcome back</h1>
        <p className="mt-2 text-muted">Sign in to pick up where you left off.</p>
      </div>
      <SocialButtons next={safeNext} />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input id="email" type="email" autoComplete="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          error={errors.password}
          action={
            <Link href="/forgot-password" className="text-[12.5px] text-subtle hover:text-foreground">
              Forgot password?
            </Link>
          }
        >
          <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : undefined} />
        </Field>
        {formError && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-[13px] text-danger">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full rounded-xl">
          {pending && <LoaderIcon className="animate-spin" />}
          Sign in
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        New to Umuhanga?{" "}
        <Link href="/sign-up" className="font-medium text-foreground hover:text-accent-text">
          Create an account
        </Link>
      </p>
    </div>
  );
}
