"use client";

import { formatDistanceToNow } from "date-fns";
import {
  AlertCircleIcon,
  CheckIcon,
  CloudCheckIcon,
  GitBranchIcon,
} from "lucide-react";

import { AsterMark } from "@/components/brand";
import { cn } from "@/lib/utils";

import { useEditor } from "@/features/editor/hooks/use-editor";
import { useWorkspaceStore } from "@/features/editor/store/use-workspace-store";

import { useFile } from "../hooks/use-files";
import { useProject } from "../hooks/use-projects";

import { Id } from "../../../../convex/_generated/dataModel";

const languageFor = (fileName?: string) => {
  if (!fileName) return "Plain Text";
  const extension = fileName.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "tsx":
      return "TypeScript React";
    case "ts":
      return "TypeScript";
    case "jsx":
      return "JavaScript React";
    case "js":
    case "mjs":
    case "cjs":
      return "JavaScript";
    case "css":
      return "CSS";
    case "scss":
      return "SCSS";
    case "html":
      return "HTML";
    case "json":
      return "JSON";
    case "md":
    case "mdx":
      return "Markdown";
    case "py":
      return "Python";
    case "sh":
    case "bash":
      return "Shell";
    case "yml":
    case "yaml":
      return "YAML";
    case "svg":
      return "SVG";
    default:
      return "Plain Text";
  }
};

export const WorkspaceStatusBar = ({
  projectId,
  activeView,
  aiOpen,
  onToggleAi,
}: {
  projectId: Id<"projects">;
  activeView: "editor" | "preview";
  aiOpen: boolean;
  onToggleAi: () => void;
}) => {
  const project = useProject(projectId);
  const { activeTabId } = useEditor(projectId);
  const activeFile = useFile(activeTabId);
  const cursor = useWorkspaceStore((state) => state.cursor);

  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 border-t border-white/[0.07] bg-[#090a0a] px-2.5 text-[10px] text-white/40">
      <span className="flex items-center gap-1 text-mint/70">
        <GitBranchIcon className="size-3" />
        main
      </span>
      <span className="hidden items-center gap-1 sm:flex">
        <CloudCheckIcon className="size-3" />
        Saved
        {project?.updatedAt
          ? ` ${formatDistanceToNow(project.updatedAt, { addSuffix: true })}`
          : ""}
      </span>

      <span className="hidden items-center gap-1 text-white/25 md:flex">
        <CheckIcon className="size-3 text-mint/60" />
        0 problems
      </span>

      <span className="ml-auto hidden truncate text-white/25 md:block">
        {project?.name}
      </span>

      <span className="hidden items-center gap-1 text-white/30 sm:flex">
        <AlertCircleIcon className="size-2.5" />0
      </span>

      <span className="hidden sm:block">
        Ln {cursor.line}, Col {cursor.column}
      </span>
      <span className="hidden md:block">Spaces: 2</span>
      <span className="hidden md:block">UTF-8</span>
      <span>{activeView === "preview" ? "Preview" : languageFor(activeFile?.name)}</span>

      <button
        type="button"
        onClick={onToggleAi}
        aria-pressed={aiOpen}
        className={cn(
          "flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors",
          aiOpen
            ? "bg-mint/10 text-mint/80 hover:bg-mint/15"
            : "text-white/40 hover:bg-white/[0.06] hover:text-white/70",
        )}
      >
        <AsterMark className="size-2.5" />
        {aiOpen ? "AI on" : "AI off"}
      </button>
    </footer>
  );
};
