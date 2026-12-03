"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { EditorThemeId } from "@/lib/editor-themes";

export type Preferences = {
  editorTheme: EditorThemeId;
  fontSize: number;
  tabSize: 2 | 4;
  wordWrap: boolean;
  lineNumbers: boolean;
  keymap: "vscode" | "vim";
  sidebarSide: "left" | "right";
  agentDocked: boolean;
};

type PreferencesState = Preferences & {
  set: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  reset: () => void;
};

export const defaultPreferences: Preferences = {
  editorTheme: "ikirezi",
  fontSize: 13,
  tabSize: 2,
  wordWrap: false,
  lineNumbers: true,
  keymap: "vscode",
  sidebarSide: "left",
  agentDocked: true,
};

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      ...defaultPreferences,
      set: (key, value) => set({ [key]: value } as Partial<Preferences>),
      reset: () => set(defaultPreferences),
    }),
    { name: "umuhanga-preferences", storage: createJSONStorage(() => localStorage) },
  ),
);
