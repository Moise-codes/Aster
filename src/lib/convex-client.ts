import { ConvexHttpClient } from "convex/browser";

let client: ConvexHttpClient | null = null;

/**
 * Lazily create the server-side Convex client.
 *
 * Building must not require production credentials, so the URL is only read on
 * the first request that actually needs Convex.
 */
export const getConvex = () => {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!url) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is not configured");
  }

  client = new ConvexHttpClient(url);
  return client;
};
