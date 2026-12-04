"use client";

import {
  AppMain,
  SiteHeader,
  SitePreferencesProvider,
  type SiteHeaderLink,
  type ThemeMigration,
} from "@pixxl-tools/components";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  COOKIE_DOMAIN,
  EXTERNAL_LINKS,
  SITE_ACCENT,
  SITE_ICONS,
  SITE_LOCALE,
  SITE_NAME,
} from "@/lib/site";
import { messages } from "@/i18n/messages";

const shell = messages.shell;

const LEGACY_THEME_MIGRATION: ThemeMigration[] = [{ key: "theme" }];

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
 * `footer` is rendered on the server by the layout (SiteFooter): it needs no
 * client state.
 */
export function SiteShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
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
      // Earlier builds stored the theme under `theme`; the pre-paint script moves it once to
      // the library default `pixxl-theme`, shared by every gtktsc.com site.
      migrateFrom={LEGACY_THEME_MIGRATION}
    >
      <div className="site-shell">
        <SiteHeader
          brand={SITE_NAME}
          breakpoint="sm"
          // "/#about" is an in-page link, so it is never marked current.
          currentPath={pathname}
          links={HEADER_LINKS}
          // the app icon, as in every gtktsc.com header (links home with the name)
          logo={SITE_ICONS.svg}
          navLabel={shell.navLabel}
          themeSwitcher
          width="full"
        />
        <AppMain className="site-main">{children}</AppMain>
        {footer}
      </div>
    </SitePreferencesProvider>
  );
}
