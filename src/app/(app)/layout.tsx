import { Providers } from "@/components/providers";

/**
 * Layout for every signed-in route. Kept in a route group so the auth gate
 * applies to `/dashboard` and `/projects/[projectId]` but not to public pages.
 */
const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const clerkConfigured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
  );

  return <Providers clerkConfigured={clerkConfigured}>{children}</Providers>;
};

export default AppLayout;
