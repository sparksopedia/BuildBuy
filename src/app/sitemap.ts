import type { MetadataRoute } from "next";
import { LINKS, SITE_URL } from "@/lib/seo";

const lastModified = "2026-12-31";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified, priority: 1 },
    { url: `${SITE_URL}/guides`, lastModified, priority: 0.9 },
    ...LINKS.map((l) => ({ url: `${SITE_URL}${l.path}`, lastModified, priority: 0.8 })),
  ];
}
