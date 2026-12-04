"use client";

// The root layout itself failed, so this page brings its own <html> and the
// same library CSS groups as the layout.
import "@pixxl-tools/components/css/core.css";
import "@pixxl-tools/components/css/site.css";
import "@pixxl-tools/components/css/document.css";
import "./globals.css";
import { GlobalErrorPage } from "@pixxl-tools/components/server";
import { SITE_ACCENT } from "@/lib/site";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Last-resort error page: the house ErrorPage with the visitor's theme (shared `pixxl-theme`). */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <GlobalErrorPage
      error={error}
      reset={reset}
      // the site stores neither an accent nor a density, like its SitePreferencesProvider
      themeScript={{
        accent: SITE_ACCENT,
        accentStorageKey: false,
        defaultTheme: "system",
        densityStorageKey: false,
      }}
    />
  );
}
