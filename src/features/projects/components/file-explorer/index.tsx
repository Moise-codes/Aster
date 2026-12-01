import { useState } from "react"
import { ChevronRightIcon, CopyMinusIcon, FilePlusCornerIcon, FolderPlusIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

import { useProject } from "../../hooks/use-projects"
import { Id } from "../../../../../convex/_generated/dataModel"
import { 
  useCreateFile,
  useCreateFolder,
  useFolderContents
} from "../../hooks/use-files"
import { CreateInput } from "./create-input"
import { LoadingRow } from "./loading-row"
import { Tree } from "./tree"

export const FileExplorer = ({ 
  projectId
}: { 
  projectId: Id<"projects">
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [collapseKey, setCollapseKey] = useState(0);
  const [creating, setCreating] = useState<"file" | "folder" | null>(
    null
  );

  const project = useProject(projectId);
  const rootFiles = useFolderContents({
    projectId,
    enabled: isOpen,
  });

  const createFile = useCreateFile();
  const createFolder = useCreateFolder();
  const handleCreate = (name: string) => {
    setCreating(null);

    if (creating === "file") {
      createFile({
        projectId,
        name,
        content: "",
        parentId: undefined,
      });
    } else {
      createFolder({
        projectId,
        name,
        parentId: undefined,
      });
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0b0d0c]">
      <ScrollArea className="h-full">
        <div
          role="button"
          onClick={() => setIsOpen((value) => !value)}
          className="group/project flex h-8 w-full cursor-pointer items-center gap-0.5 border-b border-white/[0.04] pl-1.5 pr-1 text-left hover:bg-white/[0.03]"
        >
          <ChevronRightIcon
            className={cn(
              "size-3.5 shrink-0 text-white/30",
              isOpen && "rotate-90"
            )}
          />
          <p className="line-clamp-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/45">
            {project?.name ?? "Loading..."}
          </p>
          <div className="ml-auto flex items-center gap-0.5 opacity-0 transition-opacity duration-0 group-hover/project:opacity-100">
            <Button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setIsOpen(true);
                setCreating("file");
              }}
              variant="highlight"
              size="icon-xs"
              title="New file"
              className="size-5 text-white/40 hover:bg-white/[0.08] hover:text-white/80"
            >
              <FilePlusCornerIcon className="size-3" />
            </Button>
            <Button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setIsOpen(true);
                setCreating("folder");
              }}
              variant="highlight"
              size="icon-xs"
              title="New folder"
              className="size-5 text-white/40 hover:bg-white/[0.08] hover:text-white/80"
            >
              <FolderPlusIcon className="size-3" />
            </Button>
            <Button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setCollapseKey((prev) => prev + 1);
              }}
              variant="highlight"
              size="icon-xs"
              title="Collapse folders"
              className="size-5 text-white/40 hover:bg-white/[0.08] hover:text-white/80"
            >
              <CopyMinusIcon className="size-3" />
            </Button>
          </div>
        </div>
        {isOpen && (
          <>
            {rootFiles === undefined && <LoadingRow level={0} />}
            {creating && (
              <CreateInput
                type={creating}
                level={0}
                onSubmit={handleCreate}
                onCancel={() => setCreating(null)}
              />
            )}
            {rootFiles?.map((item) => (
              <Tree
                key={`${item._id}-${collapseKey}`}
                item={item}
                level={0}
                projectId={projectId}
              />
            ))}
          </>
        )}
      </ScrollArea>
    </div>
  )
}