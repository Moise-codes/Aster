import type { Metadata } from "next";

import { ProjectView } from "@/features/workbench/components/project-view";

export const metadata: Metadata = { title: "Workbench" };

export default async function ProjectPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <ProjectView projectId={projectId} />;
}
