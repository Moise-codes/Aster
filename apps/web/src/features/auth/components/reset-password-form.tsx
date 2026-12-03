"use client";

import { LoaderIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/features/auth/components/password-input";
import { ApiError, resetPassword } from "@/lib/api";

export function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!token) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-title text-3xl text-foreground">This link has expired</h1>
        <p className="text-muted">Reset links work once and expire after 30 minutes. Ask for a new one.</p>
        <Button asChild className="self-start">
          <Link href="/forgot-password">Send a new link</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters.");
    setPending(true);
    try {
      await resetPassword({ token, newPassword: password });
      router.push("/sign-in?reset=1");
    } catch (err) {
      setPending(false);
      setError(err instanceof ApiError ? err.message : "Couldn't reset your password. Try a new link.");
    }
  };

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-title text-3xl text-foreground">Choose a new password</h1>
        <p className="mt-2 text-muted">You&apos;ll use it the next time you sign in.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <Field label="New password" htmlFor="password" error={error}>
          <PasswordInput id="password" autoComplete="new-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? "password-error" : undefined} />
        </Field>
        <Button type="submit" size="lg" disabled={pending} className="w-full rounded-xl">
          {pending && <LoaderIcon className="animate-spin" />}
          Save password
        </Button>
      </form>
    </div>
  );
}
