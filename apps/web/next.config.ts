import path from "node:path";

import type { NextConfig } from "next";

const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  // Docker builds set STANDALONE=1 to get a self-contained server in .next/standalone.
  ...(process.env.STANDALONE === "1" ? { output: "standalone" as const, outputFileTracingRoot: path.join(__dirname, "../..") } : {}),
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ["@umuhanga/shared"],
  turbopack: { root: path.join(__dirname, "../..") },
  // The browser talks to the API through the web origin, so auth cookies are first-party.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  },
};

export default nextConfig;
