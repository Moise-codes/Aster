"use client";

import { LoaderIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input, isEmail } from "@/components/ui/field";
import { OrDivider, SocialButtons } from "@/features/auth/components/social-buttons";
import { PasswordInput } from "@/features/auth/components/password-input";
import { signIn } from "@/lib/preview-api";
import { useSession } from "@/stores/session";

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setUser = useSession((s) => s.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setPending(true);
    const user = await signIn({ email, password });
    setUser(user);
    const redirect = params.get("next");
    router.push(redirect?.startsWith("/") ? redirect : "/dashboard");
  };

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-title text-3xl text-foreground">Welcome back</h1>
        <p className="mt-2 text-muted">Sign in to pick up where you left off.</p>
      </div>
      <SocialButtons />
      <OrDivider />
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
