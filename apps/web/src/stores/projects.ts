"use client";

import type { TemplateId } from "@umuhanga/shared";
import { create } from "zustand";

import { projectsApi } from "@/lib/api";

export type Project = {
  id: string;
  name: string;
  template: TemplateId;
  createdAt: number;
  updatedAt: number;
  fileCount: number;
  /** Present once the project has been opened. */
  files?: Record<string, string>;
};

type SaveState = "saved" | "saving" | "error";

type ProjectsState = {
  projects: Project[];
  status: "idle" | "loading" | "ready" | "error";
  saveState: SaveState;
  load: () => Promise<void>;
  open: (id: string) => Promise<Project | null>;
  create: (name: string, template: TemplateId) => Promise<Project>;
  rename: (id: string, name: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  writeFile: (id: string, path: string, content: string) => void;
  deleteFile: (id: string, path: string) => Promise<void>;
  /** Applies changes that already happened on the server (terminal commands, pulls). Nothing is saved. */
  applyRemote: (id: string, changes: Record<string, string | null>) => void;
};

const toProject = (p: { id: string; name: string; template: TemplateId; createdAt: string; updatedAt: string; fileCount: number }): Project => ({
  ...p,
  createdAt: Date.parse(p.createdAt),
  updatedAt: Date.parse(p.updatedAt),
});

/** Pending saves, keyed by project and path, so typing doesn't send a request per keystroke. */
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const SAVE_DELAY = 700;

export const useProjects = create<ProjectsState>()((set, get) => {
  const patch = (id: string, fn: (p: Project) => Project) =>
    set({ projects: get().projects.map((p) => (p.id === id ? fn(p) : p)) });

  return {
    projects: [],
    status: "idle",
    saveState: "saved",

    load: async () => {
      set({ status: get().projects.length ? "ready" : "loading" });
      try {
        const list = (await projectsApi.list()).map(toProject);
        // Keep already-loaded file contents for projects we have open.
        const known = new Map(get().projects.map((p) => [p.id, p.files]));
        set({ projects: list.map((p) => ({ ...p, files: known.get(p.id) })), status: "ready" });
      } catch {
        set({ status: "error" });
      }
    },

    open: async (id) => {
      try {
        const detail = await projectsApi.get(id);
        const project = { ...toProject(detail), files: detail.files };
        const exists = get().projects.some((p) => p.id === id);
        set({ projects: exists ? get().projects.map((p) => (p.id === id ? project : p)) : [project, ...get().projects] });
        return project;
      } catch {
        return null;
      }
    },

    create: async (name, template) => {
      const project = toProject(await projectsApi.create(name, template));
      set({ projects: [project, ...get().projects] });
      return project;
    },

    rename: async (id, name) => {
      await projectsApi.rename(id, name);
      patch(id, (p) => ({ ...p, name, updatedAt: Date.now() }));
    },

    remove: async (id) => {
      await projectsApi.remove(id);
      set({ projects: get().projects.filter((p) => p.id !== id) });
    },

    writeFile: (id, path, content) => {
      patch(id, (p) => ({ ...p, files: { ...(p.files ?? {}), [path]: content }, updatedAt: Date.now() }));
      const key = `${id}:${path}`;
      clearTimeout(timers.get(key));
      set({ saveState: "saving" });
      timers.set(
        key,
        setTimeout(async () => {
          timers.delete(key);
          try {
            await projectsApi.writeFile(id, path, content);
            if (timers.size === 0) set({ saveState: "saved" });
          } catch {
            set({ saveState: "error" });
          }
        }, SAVE_DELAY),
      );
    },

    deleteFile: async (id, path) => {
      patch(id, (p) => ({
        ...p,
        files: Object.fromEntries(Object.entries(p.files ?? {}).filter(([f]) => f !== path && !f.startsWith(path + "/"))),
      }));
      await projectsApi.deleteFile(id, path);
    },

    applyRemote: (id, changes) => {
      patch(id, (p) => {
        const files = { ...(p.files ?? {}) };
        for (const [path, content] of Object.entries(changes)) {
          // A save of ours is still pending for this file: keep what the person typed.
          if (timers.has(`${id}:${path}`)) continue;
          if (content === null) delete files[path];
          else files[path] = content;
        }
        return { ...p, files, fileCount: Object.keys(files).length, updatedAt: Date.now() };
      });
    },
  };
});

/** A project whose files have been loaded; the workbench only ever receives these. */
export type OpenProject = Project & { files: Record<string, string> };
