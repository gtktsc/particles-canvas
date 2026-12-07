import type { MetadataRoute } from "next";
import { toCanonicalUrl } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    host: SITE_URL,
    rules: { allow: "/", userAgent: "*" },
    sitemap: toCanonicalUrl("/sitemap.xml"),
  };
}
