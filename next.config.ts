import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The agreement PDF reads these files while it runs, so they have to ship with the server.
  outputFileTracingIncludes: {
    "/api/agreements": ["./src/assets/fonts/*.ttf", "./public/images/logo/logo-primary-color.png"],
    "/api/agreements/pdf": ["./src/assets/fonts/*.ttf", "./public/images/logo/logo-primary-color.png"],
  },
  // Private links: keep them out of search engines and out of other sites' logs.
  async headers() {
    return ["/agreement/:path*", "/event/:path*"].map((source) => ({
      source,
      headers: [
        { key: "Referrer-Policy", value: "same-origin" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }));
  },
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
