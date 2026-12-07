import { createSecurityHeaders } from "@pixxl-tools/components/security";
import { describe, expect, it } from "vitest";
import { getSecurityHeaderRoutes } from "../../next.config";

/** The headers of the one route (every path). */
const getSecurityHeaders = (development: boolean) => {
  const routes = getSecurityHeaderRoutes(development);
  expect(routes).toHaveLength(1);
  expect(routes[0].source).toBe("/(.*)");
  return routes[0].headers;
};

const headerMap = (development: boolean) =>
  new Map(getSecurityHeaders(development).map(({ key, value }) => [key, value]));

describe("security headers", () => {
  it("are the library's house headers, with no extra sources", () => {
    expect(getSecurityHeaders(false)).toEqual(createSecurityHeaders());
    expect(getSecurityHeaders(true)).toEqual(createSecurityHeaders({ development: true }));
  });

  it("locks down framing, sniffing, referrers and powerful features in production", () => {
    const headers = headerMap(false);

    expect(headers.get("Strict-Transport-Security")).toMatch(/^max-age=63072000\b/);
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("Permissions-Policy")).toContain("camera=()");
    expect(headers.get("Cross-Origin-Opener-Policy")).toBe("same-origin");
    expect(headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
    expect(headers.get("Content-Security-Policy")).toContain("object-src 'none'");
  });

  it("keeps eval and HSTS out of production but allows them for the dev server", () => {
    const production = headerMap(false).get("Content-Security-Policy");
    const development = headerMap(true).get("Content-Security-Policy");

    expect(production).not.toContain("'unsafe-eval'");
    expect(production).toContain("upgrade-insecure-requests");
    expect(development).toContain("'unsafe-eval'");
    expect(development).not.toContain("upgrade-insecure-requests");
    expect(headerMap(true).has("Strict-Transport-Security")).toBe(false);
  });

  it("does not allow third-party origins", () => {
    expect(headerMap(false).get("Content-Security-Policy")).not.toMatch(/https?:\/\//);
  });
});
