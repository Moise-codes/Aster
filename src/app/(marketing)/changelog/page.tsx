import type { Metadata } from "next";
import { ArrowUpRightIcon } from "lucide-react";

import { AsterMark } from "@/components/brand";
import { ClosingCta } from "@/features/marketing/components/closing-cta";
import { NewsletterForm } from "@/features/marketing/components/newsletter-form";
import { PageHero } from "@/features/marketing/components/page-hero";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "Every improvement, feature and fix in Aster — from agent mode to the desktop app.",
};

type Release = {
  version: string;
  date: string;
  title: string;
  summary: string;
  groups: {
    label: "New" | "Improved" | "Fixed";
    items: string[];
  }[];
};

const releases: Release[] = [
  {
    version: "v1.2.0",
    date: "November 30, 2026",
    title: "Workspace updates",
    summary:
      "Updates to the editor shell, project navigation and desktop packaging.",
    groups: [
      {
        label: "New",
        items: [
          "Added a desktop app wrapper for the studio.",
          "Added a quick-open dialog for project files.",
          "Added workspace navigation and a status bar.",
        ],
      },
      {
        label: "Improved",
        items: [
          "Updated the editor and project navigation layout.",
          "Improved the workspace loading and empty states.",
        ],
      },
      {
        label: "Fixed",
        items: [
          "Fixed layout issues in the workspace views.",
        ],
      },
    ],
  },
  {
    version: "v1.1.0",
    date: "October 18, 2026",
    title: "GitHub project transfer",
    summary:
      "Import a repository and export project files through the GitHub connection.",
    groups: [
      {
        label: "New",
        items: [
          "Import repositories from GitHub.",
          "Export project changes to GitHub.",
          "Cancel an active conversation response.",
        ],
      },
      {
        label: "Improved",
        items: [
          "Updated project transfer status in the project list.",
        ],
      },
      {
        label: "Fixed",
        items: [
          "Fixed stale file tabs after a rename.",
        ],
      },
    ],
  },
  {
    version: "v1.0.0",
    date: "September 2, 2026",
    title: "Aster is open for building",
    summary:
      "The initial studio release brought together a browser editor, project files and a preview.",
    groups: [
      {
        label: "New",
        items: [
          "Browser editor with support for common web project files.",
          "Conversational assistant with project file tools.",
          "Quick edit for selected code.",
          "Terminal and preview for supported Node projects.",
          "Project files saved to the connected workspace.",
        ],
      },
      {
        label: "Improved",
        items: [
          "Keyboard navigation in the file tree.",
        ],
      },
      {
        label: "Fixed",
        items: [
          "Fixes to the initial editor and project views.",
        ],
      },
    ],
  },
];

const tagStyles: Record<Release["groups"][number]["label"], string> = {
  New: "bg-mint/10 text-mint border-mint/20",
  Improved: "bg-sky/10 text-sky border-sky/20",
  Fixed: "bg-amber/10 text-amber border-amber/20",
};

const ChangelogPage = () => {
  return (
    <div className="overflow-x-clip">
      <PageHero
        eyebrow="Changelog"
        title={
          <>
            Every release,{" "}
            <span className="font-editorial text-mint">in the open.</span>
          </>
        }
        description="Stay up to date with the latest improvements, features and fixes. We ship small things often and big things loudly."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <NewsletterForm />
          <span className="text-[11px] text-muted-foreground">
            One email when something meaningful ships. No noise.
          </span>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-[7px] top-2 hidden w-px bg-gradient-to-b from-mint/40 via-white/10 to-transparent sm:block"
            />
            <div className="space-y-14">
              {releases.map((release, releaseIndex) => (
                <article
                  key={release.version}
                  className="relative sm:pl-12"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 hidden size-3.5 items-center justify-center rounded-full border border-mint/30 bg-[#0e1a13] sm:flex"
                  >
                    {releaseIndex === 0 ? (
                      <span className="size-1.5 rounded-full bg-mint" />
                    ) : (
                      <span className="size-1.5 rounded-full bg-white/25" />
                    )}
                  </span>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full border border-border bg-secondary/50 px-2.5 py-1 font-code text-[11px] text-foreground/75">
                      {release.version}
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      {release.date}
                    </span>
                    {releaseIndex === 0 && (
                      <span className="rounded-full border border-mint/20 bg-mint/[0.07] px-2 py-0.5 text-[10px] uppercase tracking-wider text-mint">
                        Latest
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 flex items-center gap-2 font-display text-2xl font-medium tracking-tight sm:text-3xl">
                    {release.title}
                    <AsterMark className="size-4 text-mint/60" />
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {release.summary}
                  </p>

                  <div className="mt-7 grid gap-4 sm:grid-cols-3">
                    {release.groups.map((group) => (
                      <div
                        key={group.label}
                        className="rounded-2xl border border-border bg-secondary/50 p-4"
                      >
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${tagStyles[group.label]}`}
                        >
                          {group.label}
                        </span>
                        <ul className="mt-3 space-y-2.5">
                          {group.items.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground"
                            >
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-white/25" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-secondary/50 p-6 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-[13px] font-medium">Looking for the roadmap?</p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                We share what is next and what we are deliberately not building.
              </p>
            </div>
            <a
              href="/contact"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-[12px] text-foreground/75 transition-colors hover:bg-secondary/50 hover:text-foreground"
            >
              Request the roadmap
              <ArrowUpRightIcon className="size-3.5" />
            </a>
          </div>
        </div>
      </section>

      <ClosingCta
        title="Ship the next thing."
        description="Every release above started as a builder describing something annoying. Bring yours."
      />
    </div>
  );
};

export default ChangelogPage;
