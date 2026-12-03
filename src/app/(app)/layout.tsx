import { AuthGuard } from "@/features/app/components/auth-guard";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
