"use client";

import { LoaderIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, isEmail } from "@/components/ui/field";
import { PasswordInput, passwordStrength } from "@/features/auth/components/password-input";
import { SocialButtons } from "@/features/auth/components/social-buttons";
import { ApiError, signUp } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useRedirectIfSignedIn, useSession } from "@/stores/session";

type Errors = Partial<Record<"name" | "email" | "password" | "terms", string>>;

export function SignUpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setUser = useSession((s) => s.setUser);
  const [values, setValues] = useState({ name: "", email: "", password: "", terms: false });
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState("");
  const strength = passwordStrength(values.password);
  const waitlist = params.get("plan") === "pro";
  useRedirectIfSignedIn("/dashboard");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!values.name.trim()) next.name = "Tell us what to call you.";
    if (!isEmail(values.email)) next.email = "Enter a valid email address.";
    if (values.password.length < 8) next.password = "Use at least 8 characters.";
    if (!values.terms) next.terms = "Please accept the terms to continue.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setPending(true);
    let user;
    try {
      user = await signUp(values);
    } catch (error) {
      setPending(false);
      setFormError(error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
      return;
    }
    setUser(user);
    router.push("/dashboard?welcome=1");
  };

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-title text-3xl text-foreground">Create your account</h1>
        <p className="mt-2 text-muted">
          {waitlist ? "Join early access now, we will tell you the moment Pro opens." : "Free during early access. No credit card."}
        </p>
      </div>
      <SocialButtons next="/dashboard?welcome=1" />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <Field label="Name" htmlFor="name" error={errors.name}>
          <Input id="name" autoComplete="name" autoFocus value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input id="email" type="email" autoComplete="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password}>
          <PasswordInput id="password" autoComplete="new-password" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : "password-strength"} />
          <div id="password-strength" className="flex items-center gap-3" aria-live="polite">
            <div className="grid flex-1 grid-cols-4 gap-1">
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1 rounded-full bg-border-strong transition-colors",
                    values.password && strength.score >= i && (strength.score <= 1 ? "bg-danger" : strength.score === 2 ? "bg-accent/70" : "bg-success"),
                  )}
                />
              ))}
            </div>
            <span className="w-16 text-right text-[11.5px] text-subtle">{values.password ? strength.label : ""}</span>
          </div>
        </Field>
        <div className="flex flex-col gap-1.5">
          <label className="flex items-start gap-2.5 text-[13px] text-muted">
            <Checkbox
              checked={values.terms}
              onChange={(e) => setValues({ ...values, terms: e.target.checked })}
              aria-invalid={Boolean(errors.terms)}
              className="mt-0.5"
            />
            <span>
              I agree to the{" "}
              <Link href="/legal/terms" className="text-foreground underline underline-offset-4">Terms</Link> and{" "}
              <Link href="/legal/privacy" className="text-foreground underline underline-offset-4">Privacy policy</Link>.
            </span>
          </label>
          {errors.terms && <p role="alert" className="text-[12.5px] text-danger">{errors.terms}</p>}
        </div>
        {formError && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-[13px] text-danger">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full rounded-xl">
          {pending && <LoaderIcon className="animate-spin" />}
          Create account
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-foreground hover:text-accent-text">
          Sign in
        </Link>
      </p>
    </div>
  );
}
