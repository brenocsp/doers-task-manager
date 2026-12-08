import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output: a small self-contained server for the Docker image (BL-16, RNF-09).
  output: "standalone",
  // pino uses Node.js modules; keep it out of the server bundle.
  serverExternalPackages: ["pino"],
  poweredByHeader: false,
};

export default nextConfig;
