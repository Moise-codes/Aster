"use client";

import { create } from "zustand";

export type SideView = "explorer" | "search" | "git";

/** Code the person sent to the agent from the editor. */
export type AgentSelection = { path: string; startLine: number; endLine: number; text: string };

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
  agentSelection: AgentSelection | null;
  /** Bumped to ask the agent input to take focus. */
  agentFocus: number;
  open: (path: string) => void;
  close: (path: string) => void;
  closeAll: () => void;
  setSideView: (view: SideView) => void;
  toggle: (key: "sidebarOpen" | "panelOpen" | "agentOpen") => void;
  setPalette: (open: boolean, mode?: "files" | "commands") => void;
  setCursor: (cursor: { line: number; col: number }) => void;
  reset: (agentOpen: boolean) => void;
  askAgent: (selection: AgentSelection) => void;
  clearAgentSelection: () => void;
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
  agentSelection: null,
  agentFocus: 0,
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
    set({ tabs: [], active: null, sideView: "explorer", sidebarOpen: true, panelOpen: true, agentOpen, cursor: { line: 1, col: 1 }, agentSelection: null }),
  askAgent: (selection) => set({ agentSelection: selection, agentOpen: true, agentFocus: get().agentFocus + 1 }),
  clearAgentSelection: () => set({ agentSelection: null }),
}));
