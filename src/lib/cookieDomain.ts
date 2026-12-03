export const SHARED_COOKIE_DOMAIN = ".gtktsc.com";

/**
 * Cookie domain for preferences shared by every gtktsc.com site. Only
 * gtktsc.com and its subdomains get it, so localhost and preview hosts keep
 * host-only cookies (a foreign domain would make the browser drop them).
 */
export function getCookieDomain(hostname: string | undefined): string | undefined {
  const host = (hostname ?? "").toLowerCase();
  const apex = SHARED_COOKIE_DOMAIN.slice(1);

  return host === apex || host.endsWith(SHARED_COOKIE_DOMAIN)
    ? SHARED_COOKIE_DOMAIN
    : undefined;
}
