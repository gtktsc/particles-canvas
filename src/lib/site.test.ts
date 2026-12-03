import { describe, expect, it } from "vitest";
import { getCookieDomain } from "@/lib/cookieDomain";
import { buildRootMetadata, HOME_TITLE, toCanonicalUrl } from "@/lib/metadata";
import { SITE_NAME, SITE_URL } from "@/lib/site";

describe("site identity", () => {
  it("uses the house title format: \"Site – tagline\", pages \"Page – Site\" (R2-019)", () => {
    expect(HOME_TITLE).toBe(`${SITE_NAME} – Interactive 3D particle forces sandbox`);
    expect(buildRootMetadata().title).toEqual({
      default: HOME_TITLE,
      template: `%s – ${SITE_NAME}`,
    });
  });

  it("builds canonical URLs on the gtktsc.com subdomain", () => {
    expect(SITE_URL).toBe("https://particles-canvas.gtktsc.com");
    expect(toCanonicalUrl()).toBe("https://particles-canvas.gtktsc.com/");
    expect(toCanonicalUrl("/missing")).toBe("https://particles-canvas.gtktsc.com/missing");
  });
});

describe("shared preference cookie domain", () => {
  it("shares preferences across gtktsc.com sites", () => {
    expect(getCookieDomain("particles-canvas.gtktsc.com")).toBe(".gtktsc.com");
    expect(getCookieDomain("GTKTSC.COM")).toBe(".gtktsc.com");
  });

  it("keeps host-only cookies everywhere else", () => {
    expect(getCookieDomain("localhost")).toBeUndefined();
    expect(getCookieDomain("notgtktsc.com")).toBeUndefined();
    expect(getCookieDomain("particles-canvas.vercel.app")).toBeUndefined();
    expect(getCookieDomain(undefined)).toBeUndefined();
  });
});
