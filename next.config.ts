import type { NextConfig } from "next";

/*
 * Security headers live in this file (not imported from src/) because
 * `next start` loads the compiled config without TypeScript resolution for
 * relative imports. src/lib/securityHeaders.test.ts covers them.
 */

export type SecurityHeader = {
  key: string;
  value: string;
};

/**
 * Content Security Policy for the whole site.
 *
 * - `'unsafe-inline'` scripts: Next's inline RSC payload and pixxl's
 *   ThemeScript (the pages are statically rendered, so there is no nonce).
 * - `'unsafe-inline'` styles: pixxl and React set custom properties in
 *   `style` attributes.
 * - In development React needs `'unsafe-eval'` and the dev server uses a
 *   WebSocket for HMR; `upgrade-insecure-requests` is skipped because
 *   `next dev` is served over plain HTTP.
 */
export function createContentSecurityPolicy(isDevelopment: boolean): string {
  const directives: Array<[string, ...string[]]> = [
    ["default-src", "'self'"],
    ["base-uri", "'self'"],
    ["object-src", "'none'"],
    ["frame-ancestors", "'none'"],
    ["form-action", "'self'"],
    [
      "script-src",
      "'self'",
      "'unsafe-inline'",
      ...(isDevelopment ? ["'unsafe-eval'"] : []),
    ],
    ["style-src", "'self'", "'unsafe-inline'"],
    ["img-src", "'self'", "data:", "blob:"],
    ["font-src", "'self'", "data:"],
    ["connect-src", "'self'", ...(isDevelopment ? ["ws:"] : [])],
    ["worker-src", "'self'"],
    ["manifest-src", "'self'"],
  ];

  if (!isDevelopment) {
    directives.push(["upgrade-insecure-requests"]);
  }

  return directives.map((directive) => directive.join(" ")).join("; ");
}

/**
 * Two years, this host only (no includeSubDomains/preload: other
 * *.gtktsc.com hosts decide for themselves). Skipped by `next dev`, which
 * serves plain HTTP.
 */
export const STRICT_TRANSPORT_SECURITY = "max-age=63072000";

export function createSecurityHeaders(isDevelopment: boolean): SecurityHeader[] {
  return [
    {
      key: "Content-Security-Policy",
      value: createContentSecurityPolicy(isDevelopment),
    },
    ...(isDevelopment
      ? []
      : [{ key: "Strict-Transport-Security", value: STRICT_TRANSPORT_SECURITY }]),
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}

const isDevelopment = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        headers: createSecurityHeaders(isDevelopment),
        source: "/:path*",
      },
    ];
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
