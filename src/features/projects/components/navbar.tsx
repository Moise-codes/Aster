"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  ChevronRightIcon,
  CloudCheckIcon,
  GitBranchIcon,
  LoaderIcon,
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";

import { AsterLogo } from "@/components/brand";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { Id } from "../../../../convex/_generated/dataModel";
import { useProject, useRenameProject } from "../hooks/use-projects";
import { ExportPopover } from "./export-popover";

export const Navbar = ({ projectId }: { projectId: Id<"projects"> }) => {
  const project = useProject(projectId);
  const renameProject = useRenameProject();

  const [isRenaming, setIsRenaming] = useState(false);
  const [name, setName] = useState("");

  const handleStartRename = () => {
    if (!project) return;
    setName(project.name);
    setIsRenaming(true);
  };

  const handleSubmit = () => {
    if (!project) return;
    setIsRenaming(false);

    const trimmedName = name.trim();
    if (!trimmedName || trimmedName === project.name) return;

    renameProject({ id: projectId, name: trimmedName });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSubmit();
    } else if (event.key === "Escape") {
      setIsRenaming(false);
    }
  };

  return (
    <nav className="flex h-11 shrink-0 items-center gap-2 border-b border-white/[0.07] bg-[#090a0a] px-2.5">
      <AsterLogo
        markClassName="size-4"
        wordClassName="text-[10px] tracking-[0.18em]"
      />

      <span className="mx-1 h-4 w-px bg-white/10" />

      <Link
        href="/dashboard"
        className="hidden rounded px-1.5 py-1 text-[11px] text-white/40 transition-colors hover:bg-white/[0.05] hover:text-white/80 sm:block"
      >
        Projects
      </Link>
      <ChevronRightIcon className="hidden size-3 text-white/20 sm:block" />

      {isRenaming ? (
        <input
          autoFocus
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={handleSubmit}
          onKeyDown={handleKeyDown}
          className="h-6 max-w-48 truncate rounded border border-mint/30 bg-white/[0.04] px-1.5 text-[11px] text-foreground outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={handleStartRename}
          className="max-w-48 truncate rounded px-1.5 py-1 text-[11px] font-medium text-white/80 transition-colors hover:bg-white/[0.05] hover:text-foreground"
        >
          {project?.name ?? "Loading…"}
        </button>
      )}

      <span className="ml-1 hidden items-center gap-1 rounded-md border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 font-code text-[9px] text-white/35 sm:flex">
        <GitBranchIcon className="size-2.5" />
        main
      </span>

      <div className="ml-auto flex items-center gap-1">
        {project?.importStatus === "importing" ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex items-center gap-1.5 px-2 text-[10px] text-muted-foreground">
                <LoaderIcon className="size-3 animate-spin" />
                <span className="hidden sm:inline">Importing…</span>
              </span>
            </TooltipTrigger>
            <TooltipContent>Importing repository…</TooltipContent>
          </Tooltip>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="hidden items-center gap-1.5 px-2 text-[10px] text-muted-foreground md:flex">
                <CloudCheckIcon className="size-3 text-mint/70" />
                Saved{" "}
                {project?.updatedAt
                  ? formatDistanceToNow(project.updatedAt, { addSuffix: true })
                  : ""}
              </span>
            </TooltipTrigger>
            <TooltipContent>Changes are synced to your workspace</TooltipContent>
          </Tooltip>
        )}

        <ExportPopover projectId={projectId} />
        <div className="pl-1">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "size-7",
                userButtonTrigger: "rounded-full focus:shadow-none focus:ring-0",
              },
            }}
          />
        </div>
      </div>
    </nav>
  );
};
