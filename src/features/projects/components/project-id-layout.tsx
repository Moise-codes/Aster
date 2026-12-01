"use client";

import { Navbar } from "./navbar";
import { Id } from "../../../../convex/_generated/dataModel";

export const ProjectIdLayout = ({
  children,
  projectId,
}: {
  children: React.ReactNode;
  projectId: Id<"projects">;
}) => {
  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background">
      <Navbar projectId={projectId} />
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
};
