import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Avoid bundling xlsx incorrectly; used only on the client for export
  serverExternalPackages: [],
  poweredByHeader: false,
};

export default nextConfig;
