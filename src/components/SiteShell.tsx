"use client";

import {
  FooterBar,
  SiteHeader,
  SitePreferencesProvider,
  type SiteHeaderLink,
} from "@pixxl-tools/components";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { getCookieDomain } from "@/lib/cookieDomain";
import { AUTHOR_NAME, EXTERNAL_LINKS, SITE_ACCENT, SITE_LOCALE, SITE_NAME } from "@/lib/site";
import { migrateLegacyTheme } from "@/lib/themeMigration";
import { messages } from "@/i18n/messages";

// Once, when this module loads in the browser (before hydration, so the
// provider then reads the moved value): earlier builds stored the theme under
// `theme`; the library default `pixxl-theme` is shared by every gtktsc.com site.
if (typeof window !== "undefined") {
  try {
    const theme = migrateLegacyTheme(window.localStorage, document, {
      domain: getCookieDomain(window.location.hostname),
      secure: window.location.protocol === "https:",
    });

    // The theme script ran before the migration; show the moved choice now.
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    }
  } catch {
    // Storage blocked: nothing to migrate.
  }
}

const shell = messages.shell;

const HEADER_LINKS: SiteHeaderLink[] = [
  { href: "/#about", id: "about", label: shell.about },
  { href: EXTERNAL_LINKS.source, id: "source", label: shell.source },
];

const FOOTER_LINKS = [
  // The author's home page, labelled with its host name ("gtktsc.com"), same tab.
  { href: EXTERNAL_LINKS.author, label: new URL(EXTERNAL_LINKS.author).host },
];

function BrandMark() {
  return (
    <svg aria-hidden className="site-brand-mark" height="24" viewBox="0 0 24 24" width="24">
      <circle cx="12" cy="12" fill="none" r="9" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="9" fill="currentColor" r="2.5" />
      <circle className="site-brand-mark-accent" cx="15.5" cy="14.5" r="2.5" />
      <circle cx="15" cy="7.5" fill="currentColor" opacity="0.55" r="1.6" />
    </svg>
  );
}

/**
 * Client shell around every page: theme (applied before paint by the
 * provider's ThemeScript and shared across gtktsc.com), the site accent,
 * next/link for library links, the header, the main landmark and the footer.
 *
 * Header, page sections and footer all use `maxWidth="full"` (the workspace
 * needs the width), so the brand, the content and the footer share the page
 * gutter as their left edge (R2-005). The header is the default 65 px house
 * header (R2-079) with the house Light/Dark/System control (R2-004).
 */
export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Shared with the other gtktsc.com sites; host-only cookies elsewhere (localhost).
  const [cookieDomain] = useState(() =>
    typeof window === "undefined" ? undefined : getCookieDomain(window.location.hostname)
  );

  return (
    <SitePreferencesProvider
      accent={SITE_ACCENT}
      accentStorageKey={false}
      cookieDomain={cookieDomain}
      densityStorageKey={false}
      linkComponent={Link}
      locale={SITE_LOCALE}
      localeCookieName={false}
    >
      <div className="site-shell">
        <SiteHeader
          brand={
            <>
              <BrandMark />
              <span>{SITE_NAME}</span>
            </>
          }
          brandHref="/"
          breakpoint="sm"
          // "/#about" is an in-page link, so it is never marked current.
          currentPath={pathname}
          links={HEADER_LINKS}
          maxWidth="full"
          navLabel={shell.navLabel}
          skipToContent="#main"
          themeSwitcher
        />
        <main className="site-main" id="main" tabIndex={-1}>
          {children}
        </main>
        <FooterBar
          author={{ href: EXTERNAL_LINKS.author, name: AUTHOR_NAME }}
          copyright={{ owner: AUTHOR_NAME }}
          license={{ href: EXTERNAL_LINKS.license, name: "MIT" }}
          links={FOOTER_LINKS}
          linksLabel={shell.footerLinksLabel}
          maxWidth="full"
          source={{ href: EXTERNAL_LINKS.source }}
        />
      </div>
    </SitePreferencesProvider>
  );
}
