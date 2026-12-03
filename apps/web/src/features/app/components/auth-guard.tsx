"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { LogoMark } from "@/components/brand/logo";
import { useSession, useSessionHydrated } from "@/stores/session";

/** Sends signed-out visitors to /sign-in. Server-side checks replace this in Phase 3. */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const user = useSession((s) => s.user);
  const load = useSession((s) => s.load);
  const hydrated = useSessionHydrated();

  useEffect(() => {
    void load();
  }, [load]);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hydrated && !user) router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
  }, [hydrated, user, router, pathname]);

  if (!hydrated || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center" role="status" aria-label="Loading">
        <LogoMark className="size-9 animate-pulse" />
      </div>
    );
  }
  return <>{children}</>;
}
