import { EyeOffIcon, KeyRoundIcon, LockKeyholeIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/effects/reveal";
import { Container, Eyebrow } from "@/components/ui/section";

const promises = [
  { icon: EyeOffIcon, title: "Only what a request needs", body: "The agent sends the context a task requires, not your whole project." },
  { icon: ShieldCheckIcon, title: "Never used for training", body: "Your code is used to answer your requests, and nothing else." },
  { icon: KeyRoundIcon, title: "Your keys, sealed", body: "API keys you add are encrypted before they are stored and never sent back to your browser." },
];

export function PrivacySection() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal className="relative overflow-hidden rounded-[2rem] border border-border bg-surface p-8 sm:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="flex flex-col gap-5">
              <Eyebrow>Privacy</Eyebrow>
              <h2 className="text-title text-gradient text-4xl sm:text-5xl">Your code stays yours.</h2>
              <p className="max-w-md text-pretty leading-relaxed text-muted">
                Trust is the feature underneath every other feature. These are commitments, written into our{" "}
                <Link href="/legal/privacy" className="text-foreground underline underline-offset-4 hover:text-accent-text">
                  privacy policy
                </Link>
                .
              </p>
              <LockKeyholeIcon aria-hidden="true" className="mt-4 hidden size-24 text-border-strong lg:block" strokeWidth={1} />
            </div>
            <ul className="flex flex-col divide-y divide-border">
              {promises.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-5 py-6 first:pt-0 last:pb-0">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-[17px] font-medium tracking-tight text-foreground">{title}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
