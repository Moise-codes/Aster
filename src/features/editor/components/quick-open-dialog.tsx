"use client";

import { useEffect, useMemo, useState } from "react";
import { FileIcon } from "@react-symbols/icons/utils";
import { CornerDownLeftIcon, SearchIcon } from "lucide-react";

import { Kbd } from "@/components/ui/kbd";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

import { useFiles } from "@/features/projects/hooks/use-files";
import { useEditor } from "@/features/editor/hooks/use-editor";

import { Id } from "../../../../convex/_generated/dataModel";

export const QuickOpenDialog = ({
  projectId,
  open,
  onOpenChange,
}: {
  projectId: Id<"projects">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const files = useFiles(projectId);
  const { openFile } = useEditor(projectId);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return (files ?? [])
      .filter((file) => file.type === "file")
      .filter((file) => file.name.toLowerCase().includes(normalized))
      .slice(0, 60);
  }, [files, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  const selectFile = (fileId: Id<"files">) => {
    openFile(fileId, { pinned: true });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[18%] translate-y-0 gap-0 overflow-hidden rounded-xl border-white/[0.12] bg-[#0f1110] p-0 shadow-2xl sm:max-w-lg"
      >
        <DialogTitle className="sr-only">Quick open</DialogTitle>

        <div className="flex items-center gap-2 border-b border-white/[0.08] px-3">
          <SearchIcon className="size-3.5 shrink-0 text-white/35" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActiveIndex((index) =>
                  Math.min(index + 1, results.length - 1),
                );
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveIndex((index) => Math.max(index - 1, 0));
              }
              if (event.key === "Enter") {
                event.preventDefault();
                const file = results[activeIndex];
                if (file) selectFile(file._id);
              }
            }}
            placeholder="Search files by name…"
            aria-label="Search files"
            className="h-11 w-full border-0 bg-transparent font-sans text-[13px] text-foreground outline-none placeholder:text-white/25"
          />
          <Kbd className="border border-white/10 bg-white/[0.04]">esc</Kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {files === undefined && (
            <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">
              Loading files…
            </p>
          )}

          {files !== undefined && results.length === 0 && (
            <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">
              No files match “{query}”.
            </p>
          )}

          {results.map((file, index) => (
            <button
              key={file._id}
              type="button"
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => selectFile(file._id)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[12px] transition-colors ${
                index === activeIndex
                  ? "bg-white/[0.07] text-foreground"
                  : "text-foreground/60 hover:bg-white/[0.04]"
              }`}
            >
              <FileIcon fileName={file.name} autoAssign className="size-4 shrink-0" />
              <span className="truncate">{file.name}</span>
              <span className="ml-auto shrink-0 font-code text-[9px] text-white/20">
                {file.parentId ? "project" : "root"}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-3 py-2 text-[9px] text-white/30">
          <span className="flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span className="flex items-center gap-1">
              <CornerDownLeftIcon className="size-2.5" /> open
            </span>
          </span>
          <span className="font-code">⌘P</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};
