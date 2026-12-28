import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...PROJECTS.map(({ slug }) => `/work/${slug}`)].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
