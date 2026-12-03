"use client";

import { CheckIcon, LoaderIcon } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input, Select, isEmail } from "@/components/ui/field";
import { ApiError, joinReleaseList } from "@/lib/api";

export function ReleaseNotifyForm({ defaultPlatform = "macOS" }: { defaultPlatform?: string }) {
  const [email, setEmail] = useState("");
  const [platform, setPlatform] = useState(defaultPlatform);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setState("sending");
    try {
      await joinReleaseList({ email, platform: platform as "macOS" | "Windows" | "Linux" });
      setState("done");
    } catch (err) {
      setState("idle");
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    }
  };

  if (state === "done") {
    return (
      <p role="status" className="flex items-center justify-center gap-2 text-sm text-foreground">
        <CheckIcon className="size-4 text-success" />
        You&apos;re on the list. One email when {platform} is ready.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-lg flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="notify-email" className="sr-only">
          Email address
        </label>
        <Input
          id="notify-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "notify-email-error" : undefined}
          className="sm:flex-1"
        />
        <label htmlFor="notify-platform" className="sr-only">
          Platform
        </label>
        <Select id="notify-platform" value={platform} onChange={(e) => setPlatform(e.target.value)} className="sm:w-36">
          <option>macOS</option>
          <option>Windows</option>
          <option>Linux</option>
        </Select>
        <Button type="submit" disabled={state === "sending"} className="h-11">
          {state === "sending" && <LoaderIcon className="animate-spin" />}
          Notify me
        </Button>
      </div>
      {error && (
        <p id="notify-email-error" role="alert" className="text-left text-[12.5px] text-danger">
          {error}
        </p>
      )}
      <p className="text-xs text-subtle">One release email. Not a newsletter.</p>
    </form>
  );
}
