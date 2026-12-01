import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  FolderIcon,
  GlobeIcon,
  Loader2Icon,
  PlusIcon,
  SearchIcon,
} from "lucide-react";
import { FaGithub } from "react-icons/fa6";

import { Kbd } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";

import { Doc } from "../../../../convex/_generated/dataModel";

import { useProjectsPartial } from "../hooks/use-projects";

const formatTimestamp = (timestamp: number) => {
  return formatDistanceToNow(new Date(timestamp), {
    addSuffix: true,
  });
};

const getProjectIcon = (project: Doc<"projects">) => {
  if (project.importStatus === "completed") {
    return <FaGithub className="size-4 text-muted-foreground" />;
  }

  if (project.importStatus === "failed") {
    return <AlertCircleIcon className="size-4 text-amber" />;
  }

  if (project.importStatus === "importing") {
    return <Loader2Icon className="size-4 animate-spin text-muted-foreground" />;
  }

  return <GlobeIcon className="size-4 text-muted-foreground" />;
};

const projectAccent = (project: Doc<"projects">) => {
  if (project.importStatus === "completed") {
    return "bg-mint/10 text-mint";
  }
  if (project.importStatus === "failed") {
    return "bg-amber/10 text-amber";
  }
  return "bg-sky/10 text-sky";
};

interface ProjectsListProps {
  onViewAll: () => void;
}

const ProjectCard = ({
  data,
  featured,
}: {
  data: Doc<"projects">;
  featured?: boolean;
}) => {
  return (
    <Link
      href={`/projects/${data._id}`}
      className={`group relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all ${
        featured
          ? "border-mint/20 bg-gradient-to-br from-mint/[0.07] via-white/[0.02] to-transparent hover:border-mint/35"
          : "border-white/[0.08] bg-white/[0.018] hover:border-white/[0.16] hover:bg-white/[0.03]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex size-9 items-center justify-center rounded-xl ${projectAccent(data)}`}
        >
          {getProjectIcon(data)}
        </span>
        <ArrowUpRightIcon className="size-4 text-white/20 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground/60" />
      </div>

      <div className="mt-5">
        <h3 className="truncate text-[14px] font-medium tracking-tight">
          {data.name}
        </h3>
        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
          <span>Edited {formatTimestamp(data.updatedAt)}</span>
          {featured && (
            <>
              <span className="size-1 rounded-full bg-white/20" />
              <span className="text-mint/80">Continue</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
};

export const ProjectsList = ({ onViewAll }: ProjectsListProps) => {
  const projects = useProjectsPartial(6);

  if (projects === undefined) {
    return (
      <div className="flex h-32 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.01]">
        <Spinner className="size-4 text-mint" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.01] px-6 py-12 text-center">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-white/[0.04] text-muted-foreground">
          <FolderIcon className="size-5" />
        </span>
        <p className="mt-4 text-[14px] font-medium">No projects yet</p>
        <p className="mt-1 max-w-xs text-[12px] leading-relaxed text-muted-foreground">
          Describe an app above and Aster will scaffold the project, install
          dependencies and open the studio.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => (
        <ProjectCard
          key={project._id}
          data={project}
          featured={index === 0}
        />
      ))}
      <button
        type="button"
        onClick={onViewAll}
        className="group flex min-h-[132px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[0.1] bg-transparent text-muted-foreground transition-colors hover:border-white/[0.2] hover:bg-white/[0.02] hover:text-foreground"
      >
        <span className="flex size-9 items-center justify-center rounded-xl bg-white/[0.04]">
          <SearchIcon className="size-4" />
        </span>
        <span className="flex items-center gap-1.5 text-[12px]">
          View all projects
          <Kbd className="border border-white/10 bg-white/[0.05]">⌘K</Kbd>
        </span>
      </button>
    </div>
  );
};

export const ProjectsEmptyHint = () => (
  <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
    <PlusIcon className="size-3.5" />
    New projects are created with AI or imported from GitHub.
  </div>
);
