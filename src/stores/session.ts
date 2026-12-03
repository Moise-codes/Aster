"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { SessionUser } from "@/lib/preview-api";

type SessionState = {
  user: SessionUser | null;
  setUser: (user: SessionUser | null) => void;
};

/** Preview session kept in localStorage until real auth lands in Phase 3. */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
    }),
    {
      name: "umuhanga-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ user: s.user }),
    },
  ),
);

/** True once the persisted session has been read from storage on the client. */
export function useSessionHydrated() {
  return useSyncExternalStore(
    (onChange) => useSession.persist.onFinishHydration(onChange),
    () => useSession.persist.hasHydrated(),
    () => false,
  );
}
