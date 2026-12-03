"use client";

import { FolderSearchIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Workbench } from "@/features/workbench/components/workbench";
import { useProjects } from "@/stores/projects";

export function ProjectView({ projectId }: { projectId: string }) {
  const project = useProjects((s) => s.projects.find((p) => p.id === projectId));

  if (!project) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-surface-2 text-subtle">
          <FolderSearchIcon className="size-6" />
        </span>
        <div>
          <h1 className="text-title text-2xl text-foreground">Project not found</h1>
          <p className="mt-2 max-w-sm text-muted">It may have been deleted, or it lives in another browser while projects are stored locally.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard">Back to projects</Link>
        </Button>
      </main>
    );
  }

  return <Workbench project={project} />;
}
