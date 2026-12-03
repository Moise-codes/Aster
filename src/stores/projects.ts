"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { templates, type TemplateId } from "@/features/projects/templates";

export type Project = {
  id: string;
  name: string;
  template: TemplateId;
  createdAt: number;
  updatedAt: number;
  /** Flat map of file path to contents. Folders are implied by paths. */
  files: Record<string, string>;
};

type ProjectsState = {
  projects: Project[];
  create: (name: string, template: TemplateId) => Project;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  writeFile: (id: string, path: string, content: string) => void;
  deleteFile: (id: string, path: string) => void;
};

const newId = () => Math.random().toString(36).slice(2, 10);

const seed = (): Project[] => {
  const now = Date.now();
  return [
    { id: "demo-store", name: "kigali-store", template: "nextjs", createdAt: now - 864e5 * 6, updatedAt: now - 36e5 * 3, files: { ...templates[1].files } },
    { id: "demo-greeter", name: "greeter-py", template: "python", createdAt: now - 864e5 * 12, updatedAt: now - 864e5 * 2, files: { ...templates[2].files } },
  ];
};

/** Preview project storage in localStorage; replaced by the database in Phase 4. */
export const useProjects = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: seed(),
      create: (name, template) => {
        const now = Date.now();
        const files = { ...(templates.find((t) => t.id === template)?.files ?? {}) };
        const project: Project = { id: newId(), name, template, createdAt: now, updatedAt: now, files };
        set({ projects: [project, ...get().projects] });
        return project;
      },
      rename: (id, name) =>
        set({ projects: get().projects.map((p) => (p.id === id ? { ...p, name, updatedAt: Date.now() } : p)) }),
      remove: (id) => set({ projects: get().projects.filter((p) => p.id !== id) }),
      writeFile: (id, path, content) =>
        set({
          projects: get().projects.map((p) =>
            p.id === id ? { ...p, files: { ...p.files, [path]: content }, updatedAt: Date.now() } : p,
          ),
        }),
      deleteFile: (id, path) =>
        set({
          projects: get().projects.map((p) => {
            if (p.id !== id) return p;
            const files = Object.fromEntries(
              Object.entries(p.files).filter(([f]) => f !== path && !f.startsWith(path + "/")),
            );
            return { ...p, files, updatedAt: Date.now() };
          }),
        }),
    }),
    { name: "umuhanga-projects", storage: createJSONStorage(() => localStorage) },
  ),
);
