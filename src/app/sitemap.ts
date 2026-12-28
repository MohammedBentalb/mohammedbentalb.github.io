import type { MetadataRoute } from "next";

import { CONTENT_UPDATED, SITE_URL } from "@/content/site";
import { projects } from "@/content/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = CONTENT_UPDATED;
  return [
    { url: SITE_URL, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/projects`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/how-i-think`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    ...projects.map((p) => ({
      url: `${SITE_URL}/work/${p.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.8,
      images: [`${SITE_URL}${p.cover.src}`],
    })),
  ];
}
