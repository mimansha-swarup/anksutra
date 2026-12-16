import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page becomes a file in dist/client. Response headers are set in public/_headers.
  output: "export",
};

export default nextConfig;
