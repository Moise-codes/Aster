"use client";

import { useState } from "react";
import { Allotment } from "allotment";
import {
  AlertTriangleIcon,
  ExternalLinkIcon,
  Loader2Icon,
  LockIcon,
  RefreshCwIcon,
  TerminalSquareIcon,
} from "lucide-react";

import { useWebContainer } from "@/features/preview/hooks/use-webcontainer";
import { PreviewSettingsPopover } from "@/features/preview/components/preview-settings-popover";
import { PreviewTerminal } from "@/features/preview/components/preview-terminal";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useProject } from "../hooks/use-projects";

import { Id } from "../../../../convex/_generated/dataModel";

export const PreviewView = ({
  projectId,
  enabled = true,
}: {
  projectId: Id<"projects">;
  enabled?: boolean;
}) => {
  const project = useProject(projectId);
  const [showTerminal, setShowTerminal] = useState(true);

  const { status, previewUrl, error, restart, terminalOutput } = useWebContainer({
    projectId,
    enabled,
    settings: project?.settings,
  });

  const isLoading = status === "booting" || status === "installing";

  return (
    <div className="flex h-full flex-col bg-[#0b0d0c]">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-white/[0.07] bg-[#0b0d0c] px-1.5">
        <Button
          size="sm"
          variant="ghost"
          className="size-6 rounded-md p-0 text-white/40 hover:bg-white/[0.06] hover:text-white/80"
          disabled={isLoading}
          onClick={restart}
          title="Restart container"
        >
          <RefreshCwIcon className={cn("size-3", isLoading && "animate-spin")} />
        </Button>

        <div className="flex h-6 min-w-0 flex-1 items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.025] px-2 font-code text-[10px] text-white/40">
          <LockIcon className="size-2.5 shrink-0 text-mint/50" />
          {isLoading ? (
            <span className="flex items-center gap-1.5">
              <Loader2Icon className="size-2.5 animate-spin" />
              {status === "booting" ? "Starting sandbox…" : "Installing dependencies…"}
            </span>
          ) : previewUrl ? (
            <span className="truncate">{previewUrl}</span>
          ) : (
            <span>Ready to preview</span>
          )}
        </div>

        <Button
          size="sm"
          variant="ghost"
          className="size-6 rounded-md p-0 text-white/40 hover:bg-white/[0.06] hover:text-white/80"
          disabled={!previewUrl}
          onClick={() => previewUrl && window.open(previewUrl, "_blank", "noopener")}
          title="Open preview in a new tab"
        >
          <ExternalLinkIcon className="size-3" />
        </Button>

        <Button
          size="sm"
          variant="ghost"
          className={cn(
            "size-6 rounded-md p-0 text-white/40 hover:bg-white/[0.06] hover:text-white/80",
            showTerminal && "bg-white/[0.06] text-white/80",
          )}
          title="Toggle terminal"
          onClick={() => setShowTerminal((value) => !value)}
        >
          <TerminalSquareIcon className="size-3" />
        </Button>
        <PreviewSettingsPopover
          projectId={projectId}
          initialValues={project?.settings}
          onSave={restart}
        />
      </div>

      <div className="min-h-0 flex-1">
        <Allotment vertical>
          <Allotment.Pane>
            {error && (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-center">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-amber/10 text-amber">
                    <AlertTriangleIcon className="size-5" />
                  </span>
                  <p className="text-[13px] font-medium">{error}</p>
                  <Button size="sm" variant="outline" onClick={restart}>
                    <RefreshCwIcon className="size-4" />
                    Restart sandbox
                  </Button>
                </div>
              </div>
            )}

            {isLoading && !error && (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-center">
                  <Loader2Icon className="size-5 animate-spin text-mint" />
                  <p className="text-[13px] font-medium">
                    {status === "booting"
                      ? "Starting the sandbox…"
                      : "Installing dependencies…"}
                  </p>
                  <p className="text-[11px] text-white/30">
                    This takes a few seconds on the first run.
                  </p>
                </div>
              </div>
            )}

            {!previewUrl && !isLoading && !error && (
              <div className="flex size-full flex-col items-center justify-center gap-2 text-center">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/[0.04] text-white/30">
                  <ExternalLinkIcon className="size-5" />
                </span>
                <p className="text-[13px] font-medium text-white/70">
                  Nothing to preview yet
                </p>
                <p className="max-w-xs text-[11px] leading-relaxed text-muted-foreground">
                  Ask Aster to scaffold an app, or add a package.json and Aster
                  will boot it here.
                </p>
              </div>
            )}

            {previewUrl && (
              <iframe
                src={previewUrl}
                className="size-full border-0 bg-white"
                title="Preview"
              />
            )}
          </Allotment.Pane>

          {showTerminal && (
            <Allotment.Pane minSize={100} maxSize={500} preferredSize={200}>
              <div className="flex h-full flex-col border-t border-white/[0.07] bg-[#0a0c0b]">
                <div className="flex h-7 shrink-0 items-center gap-1.5 border-b border-white/[0.05] px-3 text-[9px] uppercase tracking-[0.14em] text-white/35">
                  <TerminalSquareIcon className="size-3" />
                  Terminal
                  <span className="ml-auto font-code text-[9px] normal-case tracking-normal text-white/20">
                    webcontainer
                  </span>
                </div>
                <PreviewTerminal output={terminalOutput} />
              </div>
            </Allotment.Pane>
          )}
        </Allotment>
      </div>
    </div>
  );
};
