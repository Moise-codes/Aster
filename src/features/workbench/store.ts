"use client";

import { create } from "zustand";

export type SideView = "explorer" | "search" | "git";

type WorkbenchState = {
  tabs: string[];
  active: string | null;
  sideView: SideView;
  sidebarOpen: boolean;
  panelOpen: boolean;
  agentOpen: boolean;
  paletteOpen: boolean;
  paletteMode: "files" | "commands";
  cursor: { line: number; col: number };
  open: (path: string) => void;
  close: (path: string) => void;
  closeAll: () => void;
  setSideView: (view: SideView) => void;
  toggle: (key: "sidebarOpen" | "panelOpen" | "agentOpen") => void;
  setPalette: (open: boolean, mode?: "files" | "commands") => void;
  setCursor: (cursor: { line: number; col: number }) => void;
  reset: (agentOpen: boolean) => void;
};

export const useWorkbench = create<WorkbenchState>()((set, get) => ({
  tabs: [],
  active: null,
  sideView: "explorer",
  sidebarOpen: true,
  panelOpen: true,
  agentOpen: true,
  paletteOpen: false,
  paletteMode: "commands",
  cursor: { line: 1, col: 1 },
  open: (path) => {
    const { tabs } = get();
    set({ tabs: tabs.includes(path) ? tabs : [...tabs, path], active: path });
  },
  close: (path) => {
    const { tabs, active } = get();
    const index = tabs.indexOf(path);
    const next = tabs.filter((t) => t !== path);
    set({ tabs: next, active: active === path ? (next[index] ?? next[index - 1] ?? null) : active });
  },
  closeAll: () => set({ tabs: [], active: null }),
  setSideView: (view) => {
    const { sideView, sidebarOpen } = get();
    // Clicking the active view again collapses the sidebar, like VS Code.
    if (view === sideView && sidebarOpen) set({ sidebarOpen: false });
    else set({ sideView: view, sidebarOpen: true });
  },
  toggle: (key) => set({ [key]: !get()[key] } as Partial<WorkbenchState>),
  setPalette: (open, mode) => set({ paletteOpen: open, ...(mode ? { paletteMode: mode } : {}) }),
  setCursor: (cursor) => set({ cursor }),
  reset: (agentOpen) =>
    set({ tabs: [], active: null, sideView: "explorer", sidebarOpen: true, panelOpen: true, agentOpen, cursor: { line: 1, col: 1 } }),
}));
