import type { MetadataRoute } from "next";
import { person } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: person.name,
    short_name: person.shortName,
    description: `${person.title} — ${person.subtitle}`,
    start_url: "/",
    display: "standalone",
    background_color: "#0c0d0f",
    theme_color: "#0c0d0f",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
