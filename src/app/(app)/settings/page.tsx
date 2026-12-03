import type { Metadata } from "next";

import { AppShell } from "@/features/app/components/app-shell";
import { SettingsView } from "@/features/app/components/settings-view";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <AppShell>
      <SettingsView />
    </AppShell>
  );
}
