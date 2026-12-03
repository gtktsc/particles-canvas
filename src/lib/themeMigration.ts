import { getThemeFromCookie, serializeThemeCookie } from "@pixxl-tools/components/server";

/**
 * The library's default theme key and cookie name (`DEFAULT_THEME_STORAGE_KEY`
 * in @pixxl-tools/components). The site passes no `themeStorageKey`, so all
 * gtktsc.com sites share one preference; it is named here only for the
 * one-off migration below.
 */
export const LIBRARY_THEME_KEY = "pixxl-theme";
/** Theme key and cookie name of earlier builds (before the shared default). */
export const LEGACY_THEME_KEY = "theme";

type ThemeStorage = Pick<Storage, "getItem" | "removeItem" | "setItem">;
/** `document` (or a stand-in in tests): read and write `cookie`. */
type CookieJar = { cookie: string };
type CookieOptions = {
  /** `.gtktsc.com` on gtktsc.com hosts (`resolveCookieDomain(COOKIE_DOMAIN, host)`), else host-only. */
  domain?: string;
  /** `Secure` attribute; `false` on plain-http localhost. */
  secure: boolean;
};

/**
 * Moves a theme saved under the old `theme` key (localStorage, then cookie —
 * the order the old theme script read them) to `pixxl-theme` once, written
 * exactly as the library writes it (localStorage + `serializeThemeCookie`),
 * and deletes the old entries. A `pixxl-theme` choice already stored here or
 * shared by another gtktsc.com site wins; `system` is not copied (it is the
 * default). Returns the theme it wrote, if any.
 */
export function migrateLegacyTheme(
  storage: ThemeStorage,
  cookies: CookieJar,
  cookieOptions: CookieOptions = { secure: true },
): "dark" | "light" | null {
  const stored = storage.getItem(LEGACY_THEME_KEY);
  const fromCookie = getThemeFromCookie(cookies.cookie, LEGACY_THEME_KEY);
  const previous =
    stored === "light" || stored === "dark" || stored === "system" ? stored : fromCookie;
  const hasLibraryTheme =
    storage.getItem(LIBRARY_THEME_KEY) !== null || getThemeFromCookie(cookies.cookie) !== null;
  let migrated: "dark" | "light" | null = null;

  if ((previous === "light" || previous === "dark") && !hasLibraryTheme) {
    storage.setItem(LIBRARY_THEME_KEY, previous);
    cookies.cookie = serializeThemeCookie(LIBRARY_THEME_KEY, previous, cookieOptions);
    migrated = previous;
  }

  if (stored !== null) {
    storage.removeItem(LEGACY_THEME_KEY);
  }

  if (fromCookie !== null) {
    // Expire the old cookie both host-only and on the shared domain.
    cookies.cookie = serializeThemeCookie(LEGACY_THEME_KEY, "", {
      maxAgeSeconds: 0,
      secure: cookieOptions.secure,
    });

    if (cookieOptions.domain) {
      cookies.cookie = serializeThemeCookie(LEGACY_THEME_KEY, "", {
        ...cookieOptions,
        maxAgeSeconds: 0,
      });
    }
  }

  return migrated;
}
