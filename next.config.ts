import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve the Umami tracking script and its event endpoint from this site's own
  // domain, so ad blockers that block cloud.umami.is don't stop the tracking.
  // The path is deliberately generic; layout.tsx points the script at it.
  // Only these two addresses, so the rest of Umami's site isn't served from this domain.
  async rewrites() {
    return [
      { source: "/_rs/script.js", destination: "https://cloud.umami.is/script.js" },
      { source: "/_rs/api/send", destination: "https://cloud.umami.is/api/send" },
    ];
  },
};

export default nextConfig;
