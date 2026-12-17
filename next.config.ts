import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve the Umami tracking script and its event endpoint from this site's own
  // domain, so ad blockers that block cloud.umami.is don't stop the tracking.
  // The path is deliberately generic; layout.tsx points the script at it.
  async rewrites() {
    return [
      { source: "/_rs/:path*", destination: "https://cloud.umami.is/:path*" },
    ];
  },
};

export default nextConfig;
