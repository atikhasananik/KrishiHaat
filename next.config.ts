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
