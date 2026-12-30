import type { NextConfig } from "next";
import { createSecurityHeaderRoutes, type SecurityHeaderRoute } from "@pixxl-tools/components/security";

/**
 * The house security headers of the gtktsc.com sites (the library recipe, one rule for every
 * path). This site adds no sources: everything it loads is same-origin. Inline scripts stay
 * allowed (the library default) for Next's inline RSC payload and the ThemeScript; the pages
 * are static, so there is no nonce. `next dev` gets only what it needs on top (eval, inline
 * styles, HMR socket) and no HSTS. src/lib/securityHeaders.test.ts covers them.
 */
export function getSecurityHeaderRoutes(development: boolean): SecurityHeaderRoute[] {
  return createSecurityHeaderRoutes({ development });
}

const nextConfig: NextConfig = {
  // Static files only (`out/`); scripts/write-cloudflare-headers.mjs turns the headers
  // below into the `_headers` file Cloudflare reads.
  output: "export",
  headers: async () => getSecurityHeaderRoutes(process.env.NODE_ENV === "development"),
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
