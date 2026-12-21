import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/", destination: "/study/n5", permanent: false },
      { source: "/study", destination: "/study/n5", permanent: false },
      { source: "/test", destination: "/test/n5", permanent: false },
      { source: "/records", destination: "/records/n5", permanent: false },
    ];
  },
  // lib/words.ts reads these at runtime, so they must ship with the server.
  outputFileTracingIncludes: {
    "/*": ["./words/**/*.json"],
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

export default nextConfig;
