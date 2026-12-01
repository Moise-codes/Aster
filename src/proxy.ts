import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const hasClerkKeys = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

const noopMiddleware = () => NextResponse.next();

export default hasClerkKeys ? clerkMiddleware() : noopMiddleware;

export const config = {
  matcher: [
    // Auth is only needed for the private app and its API routes.
    // Scoping the matcher this way keeps public pages renderable without keys.
    "/dashboard(.*)",
    "/projects(.*)",
    "/api/(.*)",
  ],
};
