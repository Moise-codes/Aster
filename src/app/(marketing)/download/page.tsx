import { ArrowRightIcon, GlobeIcon, LaptopIcon, MonitorIcon, TerminalSquareIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/effects/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { CtaBand } from "@/features/marketing/components/cta-band";
import { PageHero } from "@/features/marketing/components/page-hero";
import { ReleaseNotifyForm } from "@/features/marketing/components/release-notify-form";

export const metadata: Metadata = {
  title: "Download",
  description: "Start Umuhanga in your browser today. Desktop apps for macOS, Windows and Linux are on the way.",
};

const platforms = [
  { name: "macOS", icon: LaptopIcon, target: "Apple silicon and Intel", file: "Umuhanga-macOS-universal.dmg" },
  { name: "Windows", icon: MonitorIcon, target: "Windows 10 and later, x64", file: "Umuhanga-Windows-x64-setup.exe" },
  { name: "Linux", icon: TerminalSquareIcon, target: ".deb, .rpm and AppImage", file: "Umuhanga-Linux-x64.AppImage" },
];

export default function DownloadPage() {
  return (
    <>
      <PageHero
        eyebrow="Download"
        title="Start in the browser. Desktop next."
        description="Umuhanga runs in any modern browser today. The desktop apps are being built now — leave your email and we will send one note the day yours is ready."
      />

      <Container className="flex max-w-[960px] flex-col gap-6 pb-24">
        <Reveal className="border-beam relative flex flex-col items-center gap-5 overflow-hidden rounded-3xl border border-accent-line bg-surface px-6 py-12 text-center shadow-elevated">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-text">
            <GlobeIcon className="size-6" />
          </span>
          <div>
            <h2 className="text-title text-3xl text-foreground">Umuhanga for the web</h2>
            <p className="mt-2 text-muted">Available in early access. Chrome, Edge, Firefox and Safari.</p>
          </div>
          <Button asChild size="lg">
            <Link href="/sign-up">
              Start building free
              <ArrowRightIcon className="transition-transform group-hover/button:translate-x-0.5" />
            </Link>
          </Button>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-3">
          {platforms.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.05} className="flex flex-col gap-4 rounded-3xl border border-border bg-surface/60 p-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-lg font-medium text-foreground">
                  <p.icon className="size-5 text-muted" />
                  {p.name}
                </span>
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-subtle">Coming soon</span>
              </div>
              <p className="text-sm text-muted">{p.target}</p>
              <p className="mt-auto truncate rounded-lg bg-surface-2 px-3 py-2 font-mono text-[11.5px] text-faint">{p.file}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="flex flex-col items-center gap-5 rounded-3xl border border-border bg-surface/60 px-6 py-12 text-center">
          <h2 className="text-title text-3xl text-foreground">Get the desktop app first.</h2>
          <p className="max-w-md text-muted">Pick your platform and we will email you once, when the first build is ready.</p>
          <ReleaseNotifyForm />
        </Reveal>

        <p className="text-center text-sm text-subtle">
          Curious what ships when? See the{" "}
          <Link href="/roadmap" className="text-foreground underline underline-offset-4 hover:text-accent-text">
            roadmap
          </Link>{" "}
          and{" "}
          <Link href="/changelog" className="text-foreground underline underline-offset-4 hover:text-accent-text">
            changelog
          </Link>
          .
        </p>
      </Container>

      <CtaBand />
    </>
  );
}
