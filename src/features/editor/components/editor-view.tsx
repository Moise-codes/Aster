import { useEffect, useRef } from "react";
import { AlertTriangleIcon, FileTextIcon, SearchIcon } from "lucide-react";

import { AsterMark } from "@/components/brand";
import { Kbd } from "@/components/ui/kbd";
import { useFile, useUpdateFile } from "@/features/projects/hooks/use-files";

import { CodeEditor } from "./code-editor";
import { useEditor } from "../hooks/use-editor";
import { TopNavigation } from "./top-navigation";
import { FileBreadcrumbs } from "./file-breadcrumbs";
import { Id } from "../../../../convex/_generated/dataModel";

const DEBOUNCE_MS = 1500;

export const EditorView = ({ projectId }: { projectId: Id<"projects"> }) => {
  const { activeTabId } = useEditor(projectId);
  const activeFile = useFile(activeTabId);
  const updateFile = useUpdateFile();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isActiveFileBinary = activeFile && activeFile.storageId;
  const isActiveFileText = activeFile && !activeFile.storageId;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [activeTabId]);

  return (
    <div className="flex h-full flex-col bg-[#0b0d0c]">
      <TopNavigation projectId={projectId} />
      {activeTabId && <FileBreadcrumbs projectId={projectId} />}
      <div className="min-h-0 flex-1">
        {!activeFile && (
          <div className="flex size-full flex-col items-center justify-center px-6 text-center">
            <div className="relative">
              <span className="absolute inset-0 rounded-full bg-mint/10 blur-2xl" />
              <AsterMark className="relative size-12 text-white/80" />
            </div>
            <h2 className="mt-5 font-display text-lg font-medium tracking-tight text-white/80">
              The studio is ready.
            </h2>
            <p className="mt-1.5 max-w-xs text-[12px] leading-relaxed text-muted-foreground">
              Open a file from the explorer, or ask Aster to create the first
              one.
            </p>
            <div className="mt-6 flex flex-col gap-2 text-[11px] text-white/40">
              <div className="flex items-center gap-2">
                <SearchIcon className="size-3" />
                Quick open
                <Kbd className="ml-auto border border-white/10 bg-white/[0.04]">⌘P</Kbd>
              </div>
              <div className="flex items-center gap-2">
                <AsterMark className="size-3 text-mint/60" />
                Ask the agent
                <Kbd className="ml-auto border border-white/10 bg-white/[0.04]">⌘J</Kbd>
              </div>
              <div className="flex items-center gap-2">
                <FileTextIcon className="size-3" />
                Toggle explorer
                <Kbd className="ml-auto border border-white/10 bg-white/[0.04]">⌘B</Kbd>
              </div>
            </div>
          </div>
        )}
        {isActiveFileText && (
          <CodeEditor
            key={activeFile._id}
            fileName={activeFile.name}
            initialValue={activeFile.content}
            onChange={(content: string) => {
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
              }

              timeoutRef.current = setTimeout(() => {
                updateFile({ id: activeFile._id, content });
              }, DEBOUNCE_MS);
            }}
          />
        )}
        {isActiveFileBinary && (
          <div className="flex size-full items-center justify-center">
            <div className="flex max-w-md flex-col items-center gap-3 text-center">
              <span className="flex size-10 items-center justify-center rounded-xl bg-amber/10 text-amber">
                <AlertTriangleIcon className="size-5" />
              </span>
              <p className="text-[13px] font-medium">Preview unavailable</p>
              <p className="text-[12px] leading-relaxed text-muted-foreground">
                This file is binary or uses an unsupported text encoding, so the
                editor cannot display it.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
