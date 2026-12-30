/**
 * Writes `out/_headers`, the response headers Cloudflare sends with the static
 * export. `next build` ignores `headers()` of a static export, so the rules
 * are read from the Next config and converted here. Runs after `next build`.
 */
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import nextConfig from "../next.config.ts";

/** Rules for files of the export, on top of the security headers. */
const ASSET_ROUTES = [
  {
    headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    source: "/_next/static/*",
  },
  // Exported without a file extension, so the type has to be stated.
  {
    headers: [{ key: "Content-Type", value: "image/png" }],
    source: "/opengraph-image*",
  },
];

/** `/(.*)` and `/docs/:path*` (Next) as `/*` and `/docs/*` (Cloudflare). */
function toCloudflarePattern(source) {
  return source.replace(/\(\.\*\)$|:path\*$/, "*");
}

function covers(general, specific) {
  return general.endsWith("*") && specific.startsWith(general.slice(0, -1));
}

/**
 * Next lets the last matching rule win. Cloudflare joins the values of every
 * matching rule with a comma, so a narrower rule first drops (`! Name`) the
 * headers it replaces. Rules go from general to narrow.
 */
export function toCloudflareHeaders(routes) {
  const rules = routes.map(({ headers, source }) => ({
    headers,
    pattern: toCloudflarePattern(source),
  }));

  return `${rules
    .map(({ headers, pattern }, index) => {
      const inherited = new Set(
        rules
          .slice(0, index)
          .filter((rule) => covers(rule.pattern, pattern))
          .flatMap((rule) => rule.headers.map(({ key }) => key)),
      );

      return [
        pattern,
        ...headers.flatMap(({ key, value }) => [
          ...(inherited.has(key) ? [`  ! ${key}`] : []),
          `  ${key}: ${value}`,
        ]),
      ].join("\n");
    })
    .join("\n\n")}\n`;
}

export async function createHeadersFile() {
  return toCloudflareHeaders([...(await nextConfig.headers()), ...ASSET_ROUTES]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await writeFile(new URL("../out/_headers", import.meta.url), await createHeadersFile());
}
