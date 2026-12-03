import { describe, expect, it } from "vitest";
import {
  createContentSecurityPolicy,
  createSecurityHeaders,
  STRICT_TRANSPORT_SECURITY,
} from "../../next.config";

const headerMap = (isDevelopment: boolean) =>
  new Map(createSecurityHeaders(isDevelopment).map(({ key, value }) => [key, value]));

describe("security headers", () => {
  it("locks down framing, sniffing, referrers and powerful features in production", () => {
    const headers = headerMap(false);

    expect(headers.get("Strict-Transport-Security")).toBe(STRICT_TRANSPORT_SECURITY);
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("Permissions-Policy")).toContain("camera=()");
    expect(headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
  });

  it("keeps eval and HSTS out of production but allows them for the dev server", () => {
    const production = createContentSecurityPolicy(false);
    const development = createContentSecurityPolicy(true);

    expect(production).not.toContain("'unsafe-eval'");
    expect(production).toContain("upgrade-insecure-requests");
    expect(development).toContain("'unsafe-eval'");
    expect(development).not.toContain("upgrade-insecure-requests");
    expect(headerMap(true).has("Strict-Transport-Security")).toBe(false);
  });

  it("does not allow third-party origins", () => {
    expect(createContentSecurityPolicy(false)).not.toMatch(/https?:\/\//);
  });
});
