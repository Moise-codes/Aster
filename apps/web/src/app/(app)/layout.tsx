import { Suspense } from "react";

import { AuthGuard } from "@/features/app/components/auth-guard";
import { OAuthErrorNotice } from "@/features/app/components/oauth-error-notice";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      {children}
      <Suspense fallback={null}>
        <OAuthErrorNotice />
      </Suspense>
    </AuthGuard>
  );
}
