import { describe, expect, it } from "vitest";
import { resolveCookieDomain } from "@pixxl-tools/components";
import { buildRootMetadata, HOME_TITLE, toCanonicalUrl } from "@/lib/metadata";
import { COOKIE_DOMAIN, SITE_CARD_DESCRIPTION, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

describe("site identity", () => {
  it("uses the house title format: \"Site – tagline\", pages \"Page – Site\" (R2-019)", () => {
    expect(HOME_TITLE).toBe(`${SITE_NAME} – Interactive 3D particle forces sandbox`);
    expect(buildRootMetadata().title).toEqual({
      default: HOME_TITLE,
      template: `%s – ${SITE_NAME}`,
    });
  });

  it("keeps the share-card description short enough for two card lines", () => {
    expect(SITE_CARD_DESCRIPTION.length).toBeLessThanOrEqual(120);
    expect(SITE_CARD_DESCRIPTION).not.toBe(SITE_DESCRIPTION);
  });

  it("builds canonical URLs on the gtktsc.com subdomain", () => {
    expect(SITE_URL).toBe("https://particles-canvas.gtktsc.com");
    expect(toCanonicalUrl()).toBe("https://particles-canvas.gtktsc.com/");
    expect(toCanonicalUrl("/missing")).toBe("https://particles-canvas.gtktsc.com/missing");
  });
});

describe("shared preference cookie domain", () => {
  it("shares preferences across gtktsc.com sites", () => {
    expect(resolveCookieDomain(COOKIE_DOMAIN, "particles-canvas.gtktsc.com")).toBe(".gtktsc.com");
    expect(resolveCookieDomain(COOKIE_DOMAIN, "GTKTSC.COM")).toBe(".gtktsc.com");
  });

  it("keeps host-only cookies everywhere else", () => {
    expect(resolveCookieDomain(COOKIE_DOMAIN, "localhost")).toBeUndefined();
    expect(resolveCookieDomain(COOKIE_DOMAIN, "notgtktsc.com")).toBeUndefined();
    expect(resolveCookieDomain(COOKIE_DOMAIN, "particles-canvas.vercel.app")).toBeUndefined();
    expect(resolveCookieDomain(COOKIE_DOMAIN, undefined)).toBeUndefined();
  });
});
