"use client";

import { FolderSearchIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Workbench } from "@/features/workbench/components/workbench";
import { useProjects, type OpenProject } from "@/stores/projects";

export function ProjectView({ projectId }: { projectId: string }) {
  const open = useProjects((s) => s.open);
  const project = useProjects((s) => s.projects.find((p) => p.id === projectId));
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let alive = true;
    void open(projectId).then((loaded) => alive && setState(loaded ? "ready" : "missing"));
    return () => {
      alive = false;
    };
  }, [open, projectId]);

  if (state === "loading" || (state === "ready" && !project?.files)) {
    return (
      <div className="flex min-h-dvh items-center justify-center" role="status" aria-label="Opening project">
        <LogoMark className="size-9 animate-pulse" />
      </div>
    );
  }

  if (state === "missing" || !project) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-surface-2 text-subtle">
          <FolderSearchIcon className="size-6" />
        </span>
        <div>
          <h1 className="text-title text-2xl text-foreground">Project not found</h1>
          <p className="mt-2 max-w-sm text-muted">It may have been deleted, or it belongs to another account.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard">Back to projects</Link>
        </Button>
      </main>
    );
  }

  return <Workbench project={project as OpenProject} />;
}
