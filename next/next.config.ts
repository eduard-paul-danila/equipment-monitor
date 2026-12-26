import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents is off on purpose: we practise the classic model (SSR / SSG / ISR with
  // `revalidate`, `dynamic`, fetch cache), which is what most existing projects use.

  // Self-contained server for the Docker image; `next start` keeps working without it.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,

  // The browser talks to Nest through this origin (used for SSE in step 6), so no CORS.
  async rewrites() {
    return [
      {
        source: "/backend/:path*",
        destination: `${process.env.API_URL ?? "http://localhost:3100/api"}/:path*`,
      },
    ];
  },
};

export default nextConfig;
