import type { NextConfig } from "next";
import { createSecurityHeaders, type SecurityHeader } from "@pixxl-tools/components/security";

/**
 * The house security headers of the gtktsc.com sites (one policy, from the
 * library). This site adds no sources: everything it loads is same-origin.
 * Inline scripts stay allowed (the library default) for Next's inline RSC
 * payload and the ThemeScript; the pages are static, so there is no nonce.
 * `next dev` gets only what it needs on top (eval, inline styles, HMR
 * socket) and no HSTS. src/lib/securityHeaders.test.ts covers them.
 */
export function getSecurityHeaders(development: boolean): SecurityHeader[] {
  return createSecurityHeaders({ development });
}

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        headers: getSecurityHeaders(process.env.NODE_ENV === "development"),
        source: "/:path*",
      },
    ];
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
