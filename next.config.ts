import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output (a small self-contained server) only for the Docker image (BL-16, RNF-09).
  // `next start`, used locally and by the end-to-end tests, needs the normal output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // pino uses Node.js modules; keep it out of the server bundle.
  serverExternalPackages: ["pino"],
  poweredByHeader: false,
};

export default nextConfig;
