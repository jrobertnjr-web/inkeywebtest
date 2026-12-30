import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old page addresses, kept working for Google, social posts, and saved links.
  async redirects() {
    return [
      { source: "/about", destination: "/djs", permanent: true },
      { source: "/packages", destination: "/your-night", permanent: true },
      { source: "/gallery", destination: "/moments", permanent: true },
      { source: "/vibe-recommender", destination: "/find-your-dj", permanent: true },
    ];
  },
};

export default nextConfig;
