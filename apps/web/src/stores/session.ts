"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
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

/**
 * On the sign-in and sign-up pages: someone who is already signed in when the
 * page opens goes straight on to `destination`. Signing in on the page itself
 * doesn't trigger it, so the form's own redirect wins.
 */
export function useRedirectIfSignedIn(destination: string) {
  const router = useRouter();
  const user = useSession((s) => s.user);
  const status = useSession((s) => s.status);
  const decided = useRef(false);

  useEffect(() => {
    if (useSession.getState().status === "idle") void useSession.getState().load();
  }, []);

  useEffect(() => {
    if (decided.current || status !== "ready") return;
    decided.current = true;
    if (user) router.replace(destination);
  }, [status, user, router, destination]);
}
