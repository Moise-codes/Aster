"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  DownloadIcon,
  FolderPlusIcon,
  TerminalIcon,
  UploadIcon,
} from "lucide-react";
import { FaGithub } from "react-icons/fa6";

import { UserButton } from "@clerk/nextjs";

import { AsterLogo, AsterMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";

import { ProjectsList } from "./projects-list";
import { ProjectsCommandDialog } from "./projects-command-dialog";
import { ImportGithubDialog } from "./import-github-dialog";
import { NewProjectDialog } from "./new-project-dialog";

const greetingForHour = () => {
  const hour = new Date().getHours();
  if (hour < 5) return "Still building";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

export const ProjectsView = () => {
  const { user } = useUser();
  const [commandDialogOpen, setCommandDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [newProjectDialogOpen, setNewProjectDialogOpen] = useState(false);
  const [greeting, setGreeting] = useState("Welcome back");

  useEffect(() => {
    setGreeting(greetingForHour());
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey) {
        if (event.key === "k") {
          event.preventDefault();
          setCommandDialogOpen(true);
        }
        if (event.key === "i") {
          event.preventDefault();
          setImportDialogOpen(true);
        }
        if (event.key === "j") {
          event.preventDefault();
          setNewProjectDialogOpen(true);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const firstName = user?.firstName ?? "builder";

  return (
    <>
      <ProjectsCommandDialog
        open={commandDialogOpen}
        onOpenChange={setCommandDialogOpen}
      />
      <ImportGithubDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
      />
      <NewProjectDialog
        open={newProjectDialogOpen}
        onOpenChange={setNewProjectDialogOpen}
      />

      <div className="relative min-h-screen overflow-x-clip bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_55%_50%_at_50%_-10%,rgba(126,234,155,0.09),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-grid opacity-[0.25] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_0%,black,transparent)]"
        />

        <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-background/75 backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-5">
            <div className="flex items-center gap-5">
              <AsterLogo />
              <span className="hidden h-4 w-px bg-white/10 sm:block" />
              <span className="hidden text-[12px] text-muted-foreground sm:block">
                Studio
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => setCommandDialogOpen(true)}
                className="hidden h-8 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 text-[12px] text-muted-foreground hover:bg-white/[0.05] hover:text-foreground sm:flex"
              >
                <AsterMark className="size-3 text-mint" />
                Search or ask
                <Kbd className="border border-white/[0.08] bg-white/[0.04] text-[9px]">
                  ⌘K
                </Kbd>
              </Button>
              <Link
                href="/download"
                className="hidden h-8 items-center gap-1.5 rounded-full px-3 text-[12px] text-muted-foreground transition-colors hover:text-foreground md:flex"
              >
                <DownloadIcon className="size-3.5" />
                Desktop
              </Link>
              <Link
                href="/"
                className="hidden h-8 items-center gap-1.5 rounded-full px-3 text-[12px] text-muted-foreground transition-colors hover:text-foreground md:flex"
              >
                aster.dev
                <ArrowUpRightIcon className="size-3" />
              </Link>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "size-8",
                    userButtonTrigger:
                      "rounded-full focus:shadow-none focus:ring-0",
                  },
                }}
              />
            </div>
          </div>
        </header>

        <main className="relative mx-auto w-full max-w-6xl px-5 pb-20 pt-12 sm:pt-16">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                <AsterMark className="size-3 text-mint" />
                Workspace
              </p>
              <h1 className="mt-4 max-w-2xl font-display text-[clamp(2rem,4.5vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.04em] text-balance">
                {greeting}, {firstName}.{" "}
                <span className="font-editorial font-normal text-white/40">
                  What are we building?
                </span>
              </h1>
            </div>
            <div className="hidden items-center gap-3 rounded-full border border-white/[0.08] bg-white/[0.02] px-4 py-2 text-[11px] text-muted-foreground lg:flex">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-mint" />
              </span>
              Agent online
              <span className="h-3 w-px bg-white/10" />
              sandbox ready
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNewProjectDialogOpen(true)}
            className="group mt-9 block w-full rounded-3xl border border-white/[0.1] bg-gradient-to-b from-white/[0.04] to-white/[0.012] p-4 text-left transition-all hover:border-mint/25 hover:from-mint/[0.05] sm:p-5"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-mint/10 text-mint">
                <AsterMark className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] text-muted-foreground/80 transition-colors group-hover:text-foreground sm:text-base">
                  Describe the app you want to build…
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] text-muted-foreground">
                      Agent mode
                    </span>
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] text-muted-foreground">
                      Next.js 16
                    </span>
                    <span className="hidden rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] text-muted-foreground sm:inline">
                      Live preview
                    </span>
                  </div>
                  <span className="flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-[11px] font-medium text-background">
                    Start building
                    <ArrowRightIcon className="size-3" />
                  </span>
                </div>
              </div>
            </div>
          </button>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setNewProjectDialogOpen(true)}
              className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.015] px-4 py-3.5 text-left transition-colors hover:border-white/[0.16] hover:bg-white/[0.03]"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-white/[0.04] text-muted-foreground group-hover:text-foreground">
                <FolderPlusIcon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-medium">New project</p>
                <p className="text-[10px] text-muted-foreground">From a prompt</p>
              </div>
              <Kbd className="border border-white/[0.08] bg-white/[0.04]">⌘J</Kbd>
            </button>

            <button
              type="button"
              onClick={() => setImportDialogOpen(true)}
              className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.015] px-4 py-3.5 text-left transition-colors hover:border-white/[0.16] hover:bg-white/[0.03]"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-white/[0.04] text-muted-foreground group-hover:text-foreground">
                <FaGithub className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-medium">Import repo</p>
                <p className="text-[10px] text-muted-foreground">From GitHub</p>
              </div>
              <Kbd className="border border-white/[0.08] bg-white/[0.04]">⌘I</Kbd>
            </button>

            <button
              type="button"
              onClick={() => setCommandDialogOpen(true)}
              className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.015] px-4 py-3.5 text-left transition-colors hover:border-white/[0.16] hover:bg-white/[0.03]"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-white/[0.04] text-muted-foreground group-hover:text-foreground">
                <UploadIcon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-medium">All projects</p>
                <p className="text-[10px] text-muted-foreground">Search workspace</p>
              </div>
              <Kbd className="border border-white/[0.08] bg-white/[0.04]">⌘K</Kbd>
            </button>

            <Link
              href="/download"
              className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.015] px-4 py-3.5 text-left transition-colors hover:border-white/[0.16] hover:bg-white/[0.03]"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-white/[0.04] text-muted-foreground group-hover:text-foreground">
                <TerminalIcon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-medium">Desktop app</p>
                <p className="text-[10px] text-muted-foreground">macOS · Win · Linux</p>
              </div>
              <ArrowUpRightIcon className="size-3.5 text-white/20 transition-colors group-hover:text-foreground/60" />
            </Link>
          </div>

          <section className="mt-12">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-medium tracking-tight">
                  Your projects
                </h2>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Everything you have built with Aster.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCommandDialogOpen(true)}
                className="flex items-center gap-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              >
                View all
                <ArrowUpRightIcon className="size-3" />
              </button>
            </div>
            <ProjectsList onViewAll={() => setCommandDialogOpen(true)} />
          </section>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-6 text-[11px] text-muted-foreground sm:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-mint" />
                All systems operational
              </span>
              <Link href="/pricing" className="hover:text-foreground">
                Plans
              </Link>
              <Link href="/changelog" className="hover:text-foreground">
                Changelog
              </Link>
              <Link href="/legal/privacy-policy" className="hover:text-foreground">
                Privacy
              </Link>
            </div>
            <span className="font-code text-[10px] text-white/25">
              Aster v1.2.0 · studio
            </span>
          </div>
        </main>
      </div>
    </>
  );
};
