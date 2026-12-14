import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/scorm/:packageId/:path*",
        destination: "/api/scorm/:packageId?file=:path*",
      },
    ];
  },
};

export default nextConfig;
