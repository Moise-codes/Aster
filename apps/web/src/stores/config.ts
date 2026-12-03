"use client";

import type { ServerConfig } from "@umuhanga/shared";
import { useEffect } from "react";
import { create } from "zustand";

import { getConfig } from "@/lib/api";

type ConfigState = { config: ServerConfig | null; loading: boolean; load: () => Promise<void> };

const fallback: ServerConfig = { providers: { google: false, github: false }, email: false, agent: false, runtime: false };

/** What the server has switched on. Loaded once per page load. */
export const useConfigStore = create<ConfigState>()((set, get) => ({
  config: null,
  loading: false,
  load: async () => {
    if (get().config || get().loading) return;
    set({ loading: true });
    const config = await getConfig().catch(() => fallback);
    set({ config, loading: false });
  },
}));

export function useServerConfig() {
  const config = useConfigStore((s) => s.config);
  const load = useConfigStore((s) => s.load);
  useEffect(() => {
    void load();
  }, [load]);
  return config;
}
