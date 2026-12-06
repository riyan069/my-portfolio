import type { MetadataRoute } from "next";
import { certifications, siteUrl } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/cv`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/certifications`, changeFrequency: "monthly", priority: 0.6 },
    ...certifications.map((c) => ({
      url: `${siteUrl}/certifications/${c.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
