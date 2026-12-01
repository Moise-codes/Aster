"use client";

import { useState } from "react";
import { ArrowUpRightIcon, CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const ContactForm = () => {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [name, setName] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    // The real endpoint is wired when email infrastructure is configured.
    window.setTimeout(() => {
      setSending(false);
      setSubmitted(true);
    }, 600);
  };

  if (submitted) {
    return (
      <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-mint/20 bg-mint/[0.04] p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-mint/15 text-mint">
          <CheckIcon className="size-5" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight">
          Message received{name ? `, ${name.split(" ")[0]}` : ""}.
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          A human from the Aster team will reply within one business day. In the
          meantime, the studio is open.
        </p>
        <Button asChild variant="outline" className="mt-6 rounded-full">
          <a href="/dashboard">
            Open the studio
            <ArrowUpRightIcon className="size-3.5" />
          </a>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-border bg-secondary/50 p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name" className="text-xs text-muted-foreground">
            Name
          </Label>
          <Input
            id="contact-name"
            name="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ada Lovelace"
            className="h-11 rounded-xl border-border bg-secondary/50"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email" className="text-xs text-muted-foreground">
            Email
          </Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="ada@company.com"
            className="h-11 rounded-xl border-border bg-secondary/50"
          />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <Label htmlFor="contact-company" className="text-xs text-muted-foreground">
          Company
        </Label>
        <Input
          id="contact-company"
          name="company"
          placeholder="Optional"
          className="h-11 rounded-xl border-border bg-secondary/50"
        />
      </div>
      <div className="mt-4 space-y-2">
        <Label htmlFor="contact-message" className="text-xs text-muted-foreground">
          What are you building?
        </Label>
        <Textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="Tell us about your team, your stack, or the thing you wish Aster did."
          className="resize-none rounded-xl border-border bg-secondary/50"
        />
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-muted-foreground">
          We reply to every message. Usually within 24 hours.
        </p>
        <Button
          type="submit"
          disabled={sending}
          className="h-11 rounded-full bg-foreground px-6 text-[14px] text-background transition-colors hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {sending ? "Sending…" : "Send message"}
          <ArrowUpRightIcon className="size-3.5" />
        </Button>
      </div>
    </form>
  );
};
