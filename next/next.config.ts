import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents is off on purpose: we practise the classic model (SSR / SSG / ISR with
  // `revalidate`, `dynamic`, fetch cache), which is what most existing projects use.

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
