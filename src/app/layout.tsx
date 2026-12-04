import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { getThemeColorMeta } from "@pixxl-tools/components/tokens";
import type { ReactNode } from "react";
// Only the library CSS groups this site renders, in the library's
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
import { SiteFooter } from "@/components/SiteFooter";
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
  // Light and dark page backgrounds; the provider points the browser chrome
  // at an explicit Light or Dark choice.
  themeColor: getThemeColorMeta(SITE_ACCENT),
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
        <SiteShell footer={<SiteFooter year={new Date().getFullYear()} />}>{children}</SiteShell>
      </body>
    </html>
  );
}
