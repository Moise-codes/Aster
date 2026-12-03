import type { Metadata } from "next";
import { Suspense } from "react";

import { AppShell } from "@/features/app/components/app-shell";
import { DashboardView } from "@/features/app/components/dashboard-view";

export const metadata: Metadata = { title: "Projects" };

export default function DashboardPage() {
  return (
    <AppShell>
      <Suspense>
        <DashboardView />
      </Suspense>
    </AppShell>
  );
}
