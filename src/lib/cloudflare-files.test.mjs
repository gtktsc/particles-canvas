import assert from "node:assert/strict";
import { test } from "vitest";
import { createSecurityHeaders } from "@pixxl-tools/components/security";
import { createHeadersFile, toCloudflareHeaders } from "../../scripts/write-cloudflare-headers.mjs";

test("every path gets the production security headers", async () => {
  const [everyPath] = (await createHeadersFile()).split("\n\n");

  assert.deepEqual(everyPath.split("\n"), [
    "/*",
    ...createSecurityHeaders({ development: false }).map(({ key, value }) => `  ${key}: ${value}`),
  ]);
});

test("only content-hashed files are cached for good", async () => {
  const immutable = (await createHeadersFile())
    .split("\n\n")
    .filter((rule) => rule.includes("immutable"))
    .map((rule) => rule.split("\n")[0]);

  assert.deepEqual(immutable, ["/_next/static/*"]);
});

test("a narrower rule replaces a header instead of adding a second value", () => {
  assert.equal(
    toCloudflareHeaders([
      { headers: [{ key: "A", value: "1" }, { key: "B", value: "1" }], source: "/(.*)" },
      { headers: [{ key: "A", value: "2" }, { key: "C", value: "2" }], source: "/docs/:path*" },
    ]),
    "/*\n  A: 1\n  B: 1\n\n/docs/*\n  ! A\n  A: 2\n  C: 2\n",
  );
});
