import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isVercelProduction = process.env.VERCEL_ENV === "production";
const configuredApiProxyTarget = process.env.API_PROXY_TARGET?.trim();
const apiProxyTarget = configuredApiProxyTarget?.replace(/\/+$/, "");

if (isVercelProduction && !apiProxyTarget) {
  throw new Error(
    "API_PROXY_TARGET must be set to the Express HTTPS origin in Vercel production.",
  );
}

if (apiProxyTarget) {
  let targetURL: URL;
  try {
    targetURL = new URL(apiProxyTarget);
  } catch {
    throw new Error("API_PROXY_TARGET must be a valid HTTPS origin.");
  }
  if (
    targetURL.protocol !== "https:" ||
    targetURL.origin !== apiProxyTarget ||
    targetURL.search ||
    targetURL.hash
  ) {
    throw new Error("API_PROXY_TARGET must be a valid HTTPS origin.");
  }
}

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Production browser auth/API traffic stays on the client origin so Better
  // Auth's state and session cookies remain first-party. Local development
  // leaves API_PROXY_TARGET unset and calls Express directly.
  async rewrites() {
    if (!apiProxyTarget) return [];
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiProxyTarget}/api/v1/:path*`,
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

export default withNextIntl(nextConfig);
