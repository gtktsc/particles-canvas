import type { Metadata } from "next";
import { createTitleTemplate, formatHomeTitle } from "@pixxl-tools/components/server";
import {
  AUTHOR_NAME,
  EXTERNAL_LINKS,
  SITE_DESCRIPTION,
  SITE_ICONS,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";

/**
 * House title format, from the library so every gtktsc.com site
 * matches: "Site – tagline" on the home page, "Page – Site" elsewhere.
 */
const TITLE_OPTIONS = { tagline: SITE_TAGLINE };

/** "particles-canvas – Interactive 3D particle forces sandbox". */
export const HOME_TITLE = formatHomeTitle(SITE_NAME, TITLE_OPTIONS);

/** Canonical URL on the gtktsc.com subdomain for a path (`/` → `https://…/`). */
export function toCanonicalUrl(pathname = "/"): string {
  return new URL(pathname, SITE_URL).toString();
}

export function buildRootMetadata(): Metadata {
  return {
    alternates: { canonical: "/" },
    applicationName: SITE_NAME,
    authors: [{ name: AUTHOR_NAME, url: EXTERNAL_LINKS.author }],
    creator: AUTHOR_NAME,
    description: SITE_DESCRIPTION,
    icons: {
      apple: SITE_ICONS.apple,
      icon: [
        { sizes: "32x32", url: SITE_ICONS.favicon },
        { type: "image/svg+xml", url: SITE_ICONS.svg },
      ],
    },
    metadataBase: new URL(SITE_URL),
    openGraph: {
      description: SITE_DESCRIPTION,
      locale: "en_US",
      siteName: SITE_NAME,
      title: HOME_TITLE,
      type: "website",
      url: "/",
    },
    // Pages set only their name: `title: "Page not found"` → "Page not found – particles-canvas".
    title: createTitleTemplate(SITE_NAME, TITLE_OPTIONS),
    twitter: {
      card: "summary_large_image",
      description: SITE_DESCRIPTION,
      title: HOME_TITLE,
    },
  };
}
