"use client";

import {
  AppMain,
  FooterBar,
  resolveCookieDomain,
  SiteHeader,
  SitePreferencesProvider,
  type SiteHeaderLink,
} from "@pixxl-tools/components";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  AUTHOR_NAME,
  COOKIE_DOMAIN,
  EXTERNAL_LINKS,
  SITE_ACCENT,
  SITE_ICONS,
  SITE_LOCALE,
  SITE_NAME,
} from "@/lib/site";
import { migrateLegacyTheme } from "@/lib/themeMigration";
import { messages } from "@/i18n/messages";

// Once, when this module loads in the browser (before hydration, so the
// provider then reads the moved value): earlier builds stored the theme under
// `theme`; the library default `pixxl-theme` is shared by every gtktsc.com site.
if (typeof window !== "undefined") {
  try {
    const theme = migrateLegacyTheme(window.localStorage, document, {
      domain: resolveCookieDomain(COOKIE_DOMAIN, window.location.hostname),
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

/**
 * Client shell around every page: theme (applied before paint by the
 * provider's ThemeScript and shared across gtktsc.com), the site accent,
 * next/link for library links, the header, the main landmark and the footer.
 *
 * The whole site is the canvas page, so header, page sections and footer use
 * the full width (`width="full"`, the app-area width): the brand, the content
 * and the footer share the page gutter as their left edge. The header is the
 * default 65 px house header with the house Light/Dark/System control.
 *
 * `year` comes from the server layout: this shell is a client component, and
 * the static pages must not render the year a visitor's clock gives.
 */
export function SiteShell({ children, year }: { children: ReactNode; year: number }) {
  const pathname = usePathname();

  return (
    <SitePreferencesProvider
      accent={SITE_ACCENT}
      accentStorageKey={false}
      cookieDomain={COOKIE_DOMAIN}
      densityStorageKey={false}
      linkComponent={Link}
      locale={SITE_LOCALE}
      localeCookieName={false}
    >
      <div className="site-shell">
        <SiteHeader
          brand={SITE_NAME}
          breakpoint="sm"
          // "/#about" is an in-page link, so it is never marked current.
          currentPath={pathname}
          links={HEADER_LINKS}
          // the app icon, as in every gtktsc.com header (links home with the name)
          logo={<Image alt="" height={32} loading="eager" src={SITE_ICONS.svg} unoptimized width={32} />}
          navLabel={shell.navLabel}
          themeSwitcher
          width="full"
        />
        <AppMain className="site-main">{children}</AppMain>
        <FooterBar
          author={{ href: EXTERNAL_LINKS.author, name: AUTHOR_NAME }}
          copyright={{ owner: AUTHOR_NAME, year }}
          license={{ href: EXTERNAL_LINKS.license, name: "MIT" }}
          source={{ href: EXTERNAL_LINKS.source }}
          width="full"
        />
      </div>
    </SitePreferencesProvider>
  );
}
