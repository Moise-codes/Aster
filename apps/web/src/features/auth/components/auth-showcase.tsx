import { CheckIcon, LoaderIcon } from "lucide-react";

import { LogoMark } from "@/components/brand/logo";
import { site } from "@/lib/site";

export function AuthShowcase() {
  return (
    <aside className="relative hidden overflow-hidden border-l border-border bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_70%_20%,color-mix(in_oklch,var(--accent)_14%,transparent),transparent)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-accent/15 blur-3xl" />

      <div className="relative">
        <p className="text-eyebrow text-accent-text">{site.stage}</p>
        <h2 className="text-display mt-5 max-w-md text-5xl text-foreground">The expert engineer in your editor.</h2>
      </div>

      <div className="relative mx-auto w-full max-w-md rounded-2xl border border-border-strong bg-background/80 p-4 shadow-elevated backdrop-blur">
        <div className="flex items-center gap-2 text-[13px]">
          <LogoMark className="size-5" />
          <span className="font-medium">Agent</span>
          <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent-text">working</span>
        </div>
        <p className="mt-3 rounded-xl bg-surface-3 px-3 py-2 text-[13px] text-foreground">Add email invites to the team settings page.</p>
        <ul className="mt-3 flex flex-col gap-1.5 text-[12.5px]">
          {[
            ["Read 4 files", "done"],
            ["Plan: table, route, email, page", "done"],
            ["Edit 4 files · +81 −1", "active"],
            ["Run tests", "todo"],
          ].map(([label, state]) => (
            <li key={label} className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-2 text-muted">
              {state === "done" ? (
                <CheckIcon className="size-3.5 text-success" />
              ) : state === "active" ? (
                <LoaderIcon className="size-3.5 animate-spin text-accent-text" />
              ) : (
                <span className="mx-1 size-1.5 rounded-full bg-faint" />
              )}
              <span className={state === "active" ? "text-foreground" : undefined}>{label}</span>
            </li>
          ))}
        </ul>
      </div>

      <figure className="relative max-w-md">
        <blockquote className="text-lg leading-relaxed text-muted">
          A code editor with an AI engineer built in. It plans, writes, runs and reviews code with you, and you stay in
          control of every change.
        </blockquote>
        <figcaption className="mt-3 text-sm text-subtle">Free during early access</figcaption>
      </figure>
    </aside>
  );
}
