import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Optional same-origin API proxy (ADR-009, superseded for the current
  // production topology by ADR-013). Direct backend URLs remain authoritative
  // for Better Auth and API clients unless callers use a relative API path.
  async rewrites() {
    const target = process.env.API_PROXY_TARGET?.replace(/\/+$/, "");
    if (!target) return [];
    return [
      {
        source: "/api/v1/:path*",
        destination: `${target}/api/v1/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/dashboard/operator/harvests/new",
        destination: "/dashboard/operator/add-batch",
        permanent: false,
      },
      {
        source: "/dashboard/operator/harvests",
        destination: "/dashboard/operator/my-batches",
        permanent: false,
      },
      {
        source: "/dashboard/admin/harvests",
        destination: "/dashboard/admin/batches",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
