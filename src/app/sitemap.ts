import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/placeholders";

const routes = [
  { path: "", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/packages", priority: 0.9 },
  { path: "/gallery", priority: 0.7 },
  { path: "/stories/mcrae-wedding", priority: 0.7 },
  { path: "/vibe-recommender", priority: 0.6 },
  { path: "/contact", priority: 0.9 },
  { path: "/privacy-policy", priority: 0.2 },
  { path: "/terms-of-use", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority }) => ({
    url: `${siteConfig.url}${path}`,
    changeFrequency: "monthly",
    priority,
  }));
}
