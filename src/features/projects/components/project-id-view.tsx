"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Allotment } from "allotment";
import {
  FilesIcon,
  HelpCircleIcon,
  HomeIcon,
  PlayIcon,
  SearchIcon,
} from "lucide-react";

import { AsterMark } from "@/components/brand";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EditorView } from "@/features/editor/components/editor-view";
import { QuickOpenDialog } from "@/features/editor/components/quick-open-dialog";
import { ConversationSidebar } from "@/features/conversations/components/conversation-sidebar";

import { FileExplorer } from "./file-explorer";
import { PreviewView } from "./preview-view";
import { WorkspaceStatusBar } from "./workspace-status-bar";

import { Id } from "../../../../convex/_generated/dataModel";

const RailButton = ({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
  onClick: () => void;
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        onClick={onClick}
        className={cn(
          "relative flex size-9 items-center justify-center rounded-lg text-white/35 transition-colors hover:bg-white/[0.06] hover:text-white/85",
          active && "bg-white/[0.07] text-white",
        )}
      >
        {active && (
          <span className="absolute -left-[7px] h-4 w-0.5 rounded-full bg-mint" />
        )}
        <Icon className="size-[17px]" />
      </button>
    </TooltipTrigger>
    <TooltipContent side="right" sideOffset={10}>
      {label}
    </TooltipContent>
  </Tooltip>
);

export const ProjectIdView = ({
  projectId,
}: {
  projectId: Id<"projects">;
}) => {
  const [activeView, setActiveView] = useState<"editor" | "preview">("editor");
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  useEffect(() => {
    if (window.innerWidth >= 1024) {
      setExplorerOpen(true);
      setAiOpen(true);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;

      if (event.key.toLowerCase() === "b") {
        event.preventDefault();
        setExplorerOpen((value) => !value);
      }
      if (event.key.toLowerCase() === "j") {
        event.preventDefault();
        setAiOpen((value) => !value);
      }
      if (event.key.toLowerCase() === "p") {
        event.preventDefault();
        setQuickOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleExplorer = () => {
    if (activeView !== "editor") {
      setActiveView("editor");
      setExplorerOpen(true);
      return;
    }
    setExplorerOpen((value) => !value);
  };

  const defaultSizes = [
    ...(explorerOpen ? [264] : []),
    900,
    ...(aiOpen ? [352] : []),
  ];

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-white/[0.07] bg-[#090a0a] py-2">
          <RailButton
            icon={FilesIcon}
            label="Explorer  ⌘B"
            active={explorerOpen && activeView === "editor"}
            onClick={handleExplorer}
          />
          <RailButton
            icon={SearchIcon}
            label="Quick open  ⌘P"
            onClick={() => setQuickOpen(true)}
          />
          <RailButton
            icon={AsterMark}
            label="Aster AI  ⌘J"
            active={aiOpen}
            onClick={() => setAiOpen((value) => !value)}
          />
          <RailButton
            icon={PlayIcon}
            label="Preview"
            active={activeView === "preview"}
            onClick={() =>
              setActiveView((view) => (view === "preview" ? "editor" : "preview"))
            }
          />

          <div className="mt-auto flex flex-col items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/dashboard"
                  aria-label="Back to projects"
                  className="flex size-9 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-white/[0.06] hover:text-white/80"
                >
                  <HomeIcon className="size-[17px]" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                All projects
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/changelog"
                  aria-label="Help and changelog"
                  className="flex size-9 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-white/[0.06] hover:text-white/80"
                >
                  <HelpCircleIcon className="size-[17px]" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                Changelog &amp; help
              </TooltipContent>
            </Tooltip>
          </div>
        </aside>

        <Allotment
          key={`${explorerOpen ? "explorer" : "no-explorer"}-${aiOpen ? "ai" : "no-ai"}`}
          className="min-w-0 flex-1"
          defaultSizes={defaultSizes}
        >
          {explorerOpen && (
            <Allotment.Pane
              snap
              minSize={200}
              maxSize={460}
              preferredSize={264}
            >
              <div className="flex h-full flex-col bg-[#0b0d0c]">
                <div className="flex h-8 shrink-0 items-center justify-between border-b border-white/[0.06] px-3">
                  <span className="text-[9px] font-medium uppercase tracking-[0.16em] text-white/35">
                    Explorer
                  </span>
                  <span className="font-code text-[9px] text-white/20">⌘B</span>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                  <FileExplorer projectId={projectId} />
                </div>
              </div>
            </Allotment.Pane>
          )}

          <Allotment.Pane minSize={360}>
            <div className="relative h-full min-h-0 bg-[#0b0d0c]">
              <div
                className={cn(
                  "absolute inset-0",
                  activeView === "editor" ? "visible" : "invisible",
                )}
              >
                <EditorView projectId={projectId} />
              </div>
              <div
                className={cn(
                  "absolute inset-0",
                  activeView === "preview" ? "visible" : "invisible",
                )}
              >
                <PreviewView
                  projectId={projectId}
                  enabled={activeView === "preview"}
                />
              </div>
            </div>
          </Allotment.Pane>

          {aiOpen && (
            <Allotment.Pane
              snap
              minSize={300}
              maxSize={560}
              preferredSize={352}
            >
              <div className="h-full border-l border-white/[0.07]">
                <ConversationSidebar projectId={projectId} />
              </div>
            </Allotment.Pane>
          )}
        </Allotment>
      </div>

      <WorkspaceStatusBar
        projectId={projectId}
        activeView={activeView}
        aiOpen={aiOpen}
        onToggleAi={() => setAiOpen((value) => !value)}
      />

      <QuickOpenDialog
        projectId={projectId}
        open={quickOpen}
        onOpenChange={setQuickOpen}
      />
    </div>
  );
};
