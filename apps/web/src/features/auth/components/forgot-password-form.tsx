"use client";

import { ArrowLeftIcon, LoaderIcon, MailCheckIcon } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input, isEmail } from "@/components/ui/field";
import { requestPasswordReset } from "@/lib/api";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setState("sending");
    try {
      await requestPasswordReset({ email });
    } catch {
      /* Same message either way, so we never reveal which emails have accounts. */
    }
    setState("sent");
  };

  return (
    <div className="flex flex-col gap-7">
      <Link href="/sign-in" className="flex w-fit items-center gap-1.5 text-sm text-subtle hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> Back to sign in
      </Link>
      {state === "sent" ? (
        <div role="status" className="flex flex-col gap-4">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-text">
            <MailCheckIcon className="size-6" />
          </span>
          <h1 className="text-title text-3xl text-foreground">Check your inbox</h1>
          <p className="text-muted">
            If an account exists for <span className="text-foreground">{email}</span>, a reset link is on its way. It expires in 30 minutes.
          </p>
        </div>
      ) : (
        <>
          <div>
            <h1 className="text-title text-3xl text-foreground">Reset your password</h1>
            <p className="mt-2 text-muted">Enter your email and we will send you a link to choose a new one.</p>
          </div>
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
            <Field label="Email" htmlFor="email" error={error}>
              <Input id="email" type="email" autoComplete="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? "email-error" : undefined} />
            </Field>
            <Button type="submit" size="lg" disabled={state === "sending"} className="w-full rounded-xl">
              {state === "sending" && <LoaderIcon className="animate-spin" />}
              Send reset link
            </Button>
          </form>
        </>
      )}
    </div>
  );
}
