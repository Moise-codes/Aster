"use client";

import { create } from "zustand";

import { getSession, type SessionUser } from "@/lib/api";

type SessionState = {
  user: SessionUser | null;
  status: "idle" | "loading" | "ready";
  setUser: (user: SessionUser | null) => void;
  /** Asks the server who is signed in. Safe to call repeatedly. */
  load: () => Promise<void>;
};

export const useSession = create<SessionState>()((set, get) => ({
  user: null,
  status: "idle",
  setUser: (user) => set({ user, status: "ready" }),
  load: async () => {
    if (get().status === "loading") return;
    set({ status: "loading" });
    try {
      set({ user: await getSession(), status: "ready" });
    } catch {
      set({ user: null, status: "ready" });
    }
  },
}));

/** True once the server has answered who the current user is. */
export function useSessionHydrated() {
  return useSession((s) => s.status === "ready");
}
