import type { MetadataRoute } from "next";
import { certifications, projects, siteUrl } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/work`, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((p) => ({
      url: `${siteUrl}/work/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${siteUrl}/cv`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/certifications`, changeFrequency: "monthly", priority: 0.6 },
    ...certifications.map((c) => ({
      url: `${siteUrl}/certifications/${c.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
