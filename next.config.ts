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
  // Same-origin API proxy (ADR-009): when API_PROXY_TARGET is set (production),
  // the browser only ever talks to this Next app — Better Auth cookies become
  // first-party and the OAuth callback returns to the same site that started
  // it. Unset locally, where the client calls the Express app directly.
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
