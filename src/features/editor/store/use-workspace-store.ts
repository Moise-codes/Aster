import { create } from "zustand";

interface CursorPosition {
  line: number;
  column: number;
}

interface WorkspaceStore {
  cursor: CursorPosition;
  setCursor: (cursor: CursorPosition) => void;
}

export const useWorkspaceStore = create<WorkspaceStore>()((set) => ({
  cursor: { line: 1, column: 1 },
  setCursor: (cursor) => set({ cursor }),
}));
