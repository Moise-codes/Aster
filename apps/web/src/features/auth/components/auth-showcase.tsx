import { CheckIcon, LoaderIcon } from "lucide-react";
import Image from "next/image";

import { LogoMark } from "@/components/brand/logo";
import { CornerMarks } from "@/components/ui/frame";
import { site } from "@/lib/site";

import kigaliSunset from "../../../../public/images/kigali-sunset.jpg";

const steps = [
  ["Read 4 files", "done"],
  ["Plan: table, route, email, page", "done"],
  ["Edit 4 files · +81 −1", "active"],
  ["Run tests", "todo"],
] as const;

/** The right half of the sign-in and sign-up pages: Kigali at dusk, with the agent at work over it. */
export function AuthShowcase() {
  return (
    <aside className="relative isolate hidden overflow-hidden border-l border-border lg:flex lg:flex-col lg:justify-between lg:p-12">
      <Image
        src={kigaliSunset}
        alt=""
        fill
        priority
        sizes="50vw"
        placeholder="blur"
        className="-z-10 object-cover object-[55%_60%]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-black/80 via-black/30 to-black/85" />

      <div className="relative">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">{site.stage}, made in Kigali</p>
        <h2 className="text-display mt-5 max-w-md text-5xl text-white">
          The expert engineer <em className="text-[oklch(0.88_0.13_86)]">in your editor.</em>
        </h2>
      </div>

      <div className="frame-corners relative mx-auto w-full max-w-md">
        <CornerMarks />
        <div className="rounded-2xl border border-white/15 bg-black/55 p-4 text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <div className="flex items-center gap-2 text-[13px]">
            <LogoMark className="size-5 text-white" />
            <span className="font-medium">Agent</span>
            <span className="ml-auto rounded-full bg-[oklch(0.84_0.155_84/0.18)] px-2 py-0.5 font-mono text-[10px] text-[oklch(0.88_0.13_86)]">working</span>
          </div>
          <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-[13px]">Add email invites to the team settings page.</p>
          <ul className="mt-3 flex flex-col gap-1.5 text-[12.5px]">
            {steps.map(([label, state]) => (
              <li key={label} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-white/65">
                {state === "done" ? (
                  <CheckIcon className="size-3.5 text-[oklch(0.78_0.13_155)]" />
                ) : state === "active" ? (
                  <LoaderIcon className="size-3.5 animate-spin text-[oklch(0.88_0.13_86)]" />
                ) : (
                  <span className="mx-1 size-1.5 rounded-full bg-white/30" />
                )}
                <span className={state === "active" ? "text-white" : undefined}>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <figure className="relative max-w-md">
        <blockquote className="text-[17px] leading-relaxed text-white/80">
          It plans, writes, runs and reviews code with you, and nothing lands until you have reviewed it.
        </blockquote>
        <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">Kigali, at dusk</figcaption>
      </figure>
    </aside>
  );
}
