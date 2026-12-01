"use client";

import { useState } from "react";
import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const NewsletterForm = () => {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="flex h-10 items-center gap-2 rounded-full border border-mint/20 bg-mint/[0.05] px-4 text-[12px] text-mint">
        <CheckIcon className="size-3.5" />
        You&apos;re on the list.
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!email) return;
        setDone(true);
      }}
      className="flex w-full max-w-sm items-center gap-2"
    >
      <Input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@company.com"
        aria-label="Email address"
        className="h-10 rounded-full border-border bg-secondary/50 px-4 text-[12px]"
      />
      <Button
        type="submit"
        className="h-10 shrink-0 rounded-full bg-foreground px-4 text-[13px] text-background transition-colors hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Subscribe
      </Button>
    </form>
  );
};
