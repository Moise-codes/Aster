import type { Metadata } from "next";
import Link from "next/link";
import {
  AppleIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CommandIcon,
  DownloadIcon,
  MonitorIcon,
  TerminalIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/features/marketing/components/page-hero";

export const metadata: Metadata = {
  title: "Download",
  description: "Check desktop app availability for Aster.",
};

const platformUrls = {
  mac: process.env.NEXT_PUBLIC_DESKTOP_MAC_URL ?? "/contact",
  windows: process.env.NEXT_PUBLIC_DESKTOP_WINDOWS_URL ?? "/contact",
  linux: process.env.NEXT_PUBLIC_DESKTOP_LINUX_URL ?? "/contact",
};

const platforms = [
  {
    name: "macOS",
    detail: "Contact us about availability",
    format: "",
    icon: AppleIcon,
    href: platformUrls.mac,
    cta: "Download for Mac",
  },
  {
    name: "Windows",
    detail: "Contact us about availability",
    format: "",
    icon: MonitorIcon,
    href: platformUrls.windows,
    cta: "Download for Windows",
  },
  {
    name: "Linux",
    detail: "Contact us about availability",
    format: "",
    icon: TerminalIcon,
    href: platformUrls.linux,
    cta: "Download for Linux",
  },
];

const included = [
  "A desktop wrapper for the Aster web studio",
  "Download links depend on published release files",
];

const DownloadPage = () => {
  return (
    <div className="overflow-x-clip">
      <PageHero
        eyebrow="Desktop"
        title={
          <>
            Aster, in a{" "}
            <span className="font-editorial text-mint">native window.</span>
          </>
        }
        description="A desktop app wrapper for the Aster studio is available. Platform downloads depend on published release files."
      >
        <p className="text-[12px] text-muted-foreground">
          Contact us to ask about a platform or release.
        </p>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-4 lg:grid-cols-3">
            {platforms.map((platform) => (
              <div
                key={platform.name}
                className="group flex flex-col rounded-3xl border border-border bg-secondary/50 p-6 transition-colors hover:border-mint/40 hover:bg-secondary/50"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary/50 text-foreground/70">
                    <platform.icon className="size-5" />
                  </span>
                  {platform.format && (
                    <span className="font-code text-[10px] text-muted-foreground/70">
                      {platform.format}
                    </span>
                  )}
                </div>
                <h2 className="mt-6 font-display text-xl font-medium tracking-tight">
                  {platform.name}
                </h2>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {platform.detail}
                </p>
                <Button
                  asChild
                  className="mt-6 h-10 w-full rounded-full bg-foreground text-[13px] text-background hover:bg-foreground/85"
                >
                  <a
                    href={platform.href}
                    target={platform.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      platform.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                  >
                    <DownloadIcon className="size-3.5" />
                    {platform.href === "/contact"
                      ? "Ask about " + platform.name
                      : platform.cta}
                  </a>
                </Button>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                What you get
              </p>
              <h2 className="mt-4 max-w-md font-display text-[clamp(1.7rem,3vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                Desktop is not a{" "}
                <span className="font-editorial text-muted-foreground">downgrade.</span>
              </h2>
              <ul className="mt-6 space-y-3">
                {included.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-[13px] text-foreground/75"
                  >
                    <span className="flex size-4 items-center justify-center rounded-full bg-mint/10 text-mint">
                      <CheckIcon className="size-2.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-border bg-[#0a0c0b] p-6">
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <CommandIcon className="size-3.5 text-mint" />
                Build the desktop app from source
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                Aster Desktop is a thin Electron shell around the studio. If you
                prefer to build it yourself, the repository ships with the full
                packaging pipeline.
              </p>
              <div className="mt-5 overflow-hidden rounded-xl border border-border bg-black/40">
                <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
                  <span className="size-2 rounded-full bg-white/10" />
                  <span className="size-2 rounded-full bg-white/10" />
                  <span className="size-2 rounded-full bg-white/10" />
                  <span className="ml-2 font-code text-[9px] text-muted-foreground/70">
                    terminal
                  </span>
                </div>
                <pre className="overflow-x-auto p-4 font-code text-[11px] leading-relaxed text-foreground/70">
                  <code>{`npm install
npm run desktop:dev     # warm reload
npm run desktop:package # installers`}</code>
                </pre>
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
                Requires Node.js 20+ and the platform toolchain (Xcode command
                line tools on macOS, NSIS on Windows, or FPM on Linux). Set{" "}
                <code className="rounded bg-secondary/50 px-1 py-0.5 font-code text-[10px] text-foreground/70">
                  ASTER_DESKTOP_URL
                </code>{" "}
                to point the shell at a deployed studio.
              </p>
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-secondary/50 p-6 sm:flex-row">
            <div>
              <p className="text-[13px] font-medium">
                Prefer to stay in the browser?
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                Nothing to install. Your projects are already there.
              </p>
            </div>
            <Button
              asChild
              variant="ghost"
              className="h-9 rounded-full border border-border px-4 text-[12px] text-foreground/75 hover:bg-secondary/50 hover:text-foreground"
            >
              <Link href="/dashboard">
                Open the studio
                <ArrowUpRightIcon className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DownloadPage;
