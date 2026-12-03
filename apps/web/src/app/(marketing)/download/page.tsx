import { ArrowRightIcon, DownloadIcon, GlobeIcon, LaptopIcon, MonitorIcon, TerminalSquareIcon } from "lucide-react";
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
  description: "Use Umuhanga in your browser, or download the desktop app for macOS, Windows and Linux.",
};

/** Installers are attached to each GitHub release; "latest" always points at the newest one. */
const RELEASES = "https://github.com/Moise-codes/Umuhanga/releases";
const download = (file: string) => `${RELEASES}/latest/download/${file}`;

const platforms = [
  { name: "macOS", icon: LaptopIcon, target: "Apple silicon and Intel", files: [{ label: "Download .dmg", file: "Umuhanga-macOS-universal.dmg" }] },
  { name: "Windows", icon: MonitorIcon, target: "Windows 10 and later, x64", files: [{ label: "Download installer", file: "Umuhanga-Windows-x64-setup.exe" }] },
  {
    name: "Linux",
    icon: TerminalSquareIcon,
    target: "x64",
    files: [
      { label: "AppImage", file: "Umuhanga-Linux-x64.AppImage" },
      { label: ".deb", file: "Umuhanga-Linux-x64.deb" },
      { label: ".rpm", file: "Umuhanga-Linux-x64.rpm" },
    ],
  },
];

export default function DownloadPage() {
  return (
    <>
      <PageHero
        eyebrow="Download"
        title={<>In your browser or <em>on your desktop.</em></>}
        description="Umuhanga runs in any modern browser. The desktop app opens the same projects, signs in the same way and updates itself."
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
              </div>
              <p className="text-sm text-muted">{p.target}</p>
              <div className="mt-auto flex flex-wrap gap-2">
                {p.files.map((f) => (
                  <Button key={f.file} asChild variant={f === p.files[0] ? "primary" : "secondary"} size="sm">
                    <a href={download(f.file)}>
                      <DownloadIcon /> {f.label}
                    </a>
                  </Button>
                ))}
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="flex flex-col items-center gap-5 rounded-3xl border border-border bg-surface/60 px-6 py-12 text-center">
          <h2 className="text-title text-3xl text-foreground">Hear about new releases.</h2>
          <p className="max-w-md text-muted">The app updates itself, but if you want a short note when a release lands, leave your email.</p>
          <ReleaseNotifyForm />
        </Reveal>

        <p className="text-center text-sm text-subtle">
          Every release and its notes are on{" "}
          <a href={RELEASES} className="text-foreground underline underline-offset-4 hover:text-accent-text">
            GitHub
          </a>
          . See also the{" "}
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
