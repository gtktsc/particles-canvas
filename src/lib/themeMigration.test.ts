import { describe, expect, it } from "vitest";
import { resolveCookieDomain } from "@pixxl-tools/components";
import { COOKIE_DOMAIN } from "@/lib/site";
import { LEGACY_THEME_KEY, LIBRARY_THEME_KEY, migrateLegacyTheme } from "@/lib/themeMigration";

function memoryStorage(entries: Record<string, string> = {}) {
  const values = new Map(Object.entries(entries));

  return {
    getItem: (key: string) => values.get(key) ?? null,
    removeItem: (key: string) => void values.delete(key),
    setItem: (key: string, value: string) => void values.set(key, value),
    snapshot: () => Object.fromEntries(values),
  };
}

/** A `document.cookie` stand-in: reads give `name=value; …`, writes set or expire one cookie. */
function cookieJar(entries: Record<string, string> = {}) {
  const values = new Map(Object.entries(entries));
  const writes: string[] = [];

  return {
    get cookie() {
      return [...values].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join("; ");
    },
    set cookie(serialized: string) {
      writes.push(serialized);
      const [pair] = serialized.split("; ");
      const separator = pair.indexOf("=");
      const name = decodeURIComponent(pair.slice(0, separator));

      if (/Max-Age=0(;|$)/.test(serialized)) {
        values.delete(name);
      } else {
        values.set(name, decodeURIComponent(pair.slice(separator + 1)));
      }
    },
    snapshot: () => Object.fromEntries(values),
    writes,
  };
}

describe("theme key migration (theme → pixxl-theme)", () => {
  it("uses the library default key", () => {
    expect(LIBRARY_THEME_KEY).toBe("pixxl-theme");
    expect(LEGACY_THEME_KEY).toBe("theme");
  });

  it("moves the old key to pixxl-theme (storage + shared cookie) once and deletes it", () => {
    const storage = memoryStorage({ theme: "dark" });
    const cookies = cookieJar({ theme: "dark" });
    const options = { domain: resolveCookieDomain(COOKIE_DOMAIN, "particles-canvas.gtktsc.com"), secure: true };

    expect(migrateLegacyTheme(storage, cookies, options)).toBe("dark");
    expect(storage.snapshot()).toEqual({ "pixxl-theme": "dark" });
    expect(cookies.snapshot()).toEqual({ "pixxl-theme": "dark" });
    expect(cookies.writes[0]).toBe(
      "pixxl-theme=dark; Path=/; Max-Age=31536000; SameSite=Lax; Domain=.gtktsc.com; Secure",
    );
    expect(cookies.writes).toContain("theme=; Path=/; Max-Age=0; SameSite=Lax; Secure");
    expect(cookies.writes).toContain(
      "theme=; Path=/; Max-Age=0; SameSite=Lax; Domain=.gtktsc.com; Secure",
    );

    // Second load: nothing left to move, nothing written.
    const writes = cookies.writes.length;
    expect(migrateLegacyTheme(storage, cookies, options)).toBeNull();
    expect(cookies.writes).toHaveLength(writes);
  });

  it("reads the old cookie when localStorage has nothing, host-only on localhost", () => {
    const storage = memoryStorage();
    const cookies = cookieJar({ theme: "light" });

    expect(
      migrateLegacyTheme(storage, cookies, { domain: resolveCookieDomain(COOKIE_DOMAIN, "localhost"), secure: false }),
    ).toBe("light");
    expect(storage.snapshot()).toEqual({ "pixxl-theme": "light" });
    expect(cookies.writes[0]).toBe("pixxl-theme=light; Path=/; Max-Age=31536000; SameSite=Lax");
    expect(cookies.writes.some((write) => write.includes("Domain="))).toBe(false);
  });

  it("never overwrites a pixxl-theme choice (stored or shared) but still deletes the old key", () => {
    const stored = memoryStorage({ "pixxl-theme": "light", theme: "dark" });

    expect(migrateLegacyTheme(stored, cookieJar())).toBeNull();
    expect(stored.snapshot()).toEqual({ "pixxl-theme": "light" });

    const shared = memoryStorage({ theme: "dark" });
    const sharedCookies = cookieJar({ "pixxl-theme": "system" });

    expect(migrateLegacyTheme(shared, sharedCookies)).toBeNull();
    expect(shared.snapshot()).toEqual({});
    expect(sharedCookies.snapshot()).toEqual({ "pixxl-theme": "system" });
  });

  it("does not copy an explicit old `system` (it beats the old cookie, as before)", () => {
    const storage = memoryStorage({ theme: "system" });
    const cookies = cookieJar({ theme: "dark" });

    expect(migrateLegacyTheme(storage, cookies)).toBeNull();
    expect(storage.snapshot()).toEqual({});
    expect(cookies.snapshot()).toEqual({});
  });
});
