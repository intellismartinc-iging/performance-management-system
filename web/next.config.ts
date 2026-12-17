import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

/** The backend serves uploaded files (backend/uploads) at /uploads. */
const apiBaseUrl = process.env.PMS_API_BASE_URL?.replace(/\/?$/, "/");

/*
 * A dev tunnel (VS Code, for example) serves the dev server on a public host, and passes on
 * "localhost:3000" as the origin of the browser. Next refuses a server action whose origin differs
 * from the public host, so the login fails. Accepted in development only: a build trusts no other origin.
 */
const DEV_TUNNEL_ORIGINS = ["localhost:3000"];

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // An employee photo is sent to a server action as base64 (up to 2 MB of image).
    serverActions: { bodySizeLimit: "4mb" },
  },
  // Same-origin photo URLs: /uploads/employees/x.png is read from the backend.
  async rewrites() {
    return apiBaseUrl ? [{ source: "/uploads/:path*", destination: `${apiBaseUrl}uploads/:path*` }] : [];
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  logging: {
    serverFunctions: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return nextConfig;
  const { experimental } = nextConfig;
  return {
    ...nextConfig,
    experimental: { ...experimental, serverActions: { ...experimental?.serverActions, allowedOrigins: DEV_TUNNEL_ORIGINS } },
  };
}
