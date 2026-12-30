import type { MetadataRoute } from "next";
import { toCanonicalUrl } from "@/lib/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ changeFrequency: "monthly", priority: 1, url: toCanonicalUrl("/") }];
}
