import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { getThemeColors } from "@pixxl-tools/components/tokens";
import type { ReactNode } from "react";
// Only the library CSS groups this site renders (R2-007), in the library's
// order: core controls (incl. Slider and Stat); forms (RadioCard); data
// (DescriptionList); site (SiteHeader, FooterBar, ThemeSwitcher, status
// pages); inspector (ResponsiveInspectorPanel and its BottomSheet); then the
// document defaults (html background/colour, body font, no UA margin).
// Nothing here needs apps.css (tool shells, data grids).
import "@pixxl-tools/components/css/core.css";
import "@pixxl-tools/components/css/forms.css";
import "@pixxl-tools/components/css/data.css";
import "@pixxl-tools/components/css/site.css";
import "@pixxl-tools/components/css/inspector.css";
import "@pixxl-tools/components/css/document.css";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";
import { buildRootMetadata } from "@/lib/metadata";
import { SITE_ACCENT } from "@/lib/site";

// Self-hosted by next/font; pixxl's sans stack reads it through
// `--pixxl-font-sans-brand` (see globals.css).
const inter = Inter({
  display: "swap",
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
});

export const metadata: Metadata = buildRootMetadata();

export const viewport: Viewport = {
  colorScheme: "light dark",
  initialScale: 1,
  themeColor: [
    {
      color: getThemeColors("light", SITE_ACCENT).background,
      media: "(prefers-color-scheme: light)",
    },
    {
      color: getThemeColors("dark", SITE_ACCENT).background,
      media: "(prefers-color-scheme: dark)",
    },
  ],
  viewportFit: "cover",
  width: "device-width",
};

/**
 * `suppressHydrationWarning`: the ThemeScript rendered by SiteShell sets the
 * stored theme on <html> before React hydrates.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      className={inter.variable}
      data-accent={SITE_ACCENT}
      lang="en"
      suppressHydrationWarning
    >
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
