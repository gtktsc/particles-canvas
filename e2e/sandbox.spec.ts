import { getThemeColors } from "@pixxl-tools/components/tokens";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { SITE_ACCENT } from "../src/lib/site";

/**
 * The sandbox and the site shell end to end, on the production build with a
 * fresh browser profile. Tests that track errors also fail on a console
 * error, so a CSP that blocks the theme script is caught.
 */

function trackErrors(page: Page): string[] {
  const errors: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  return errors;
}

const box = async (locator: Locator) => {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error("not rendered");
  return rect;
};

/** A one-finger vertical swipe (Chrome's own gesture, so `touch-action` applies). */
async function swipeUp(page: Page, x: number, y: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.synthesizeScrollGesture", {
    gestureSourceType: "touch",
    speed: 1200,
    x,
    y,
    yDistance: -300,
  });
  await cdp.detach();
}

test.describe("site shell", () => {
  test("header: the house Light/Dark/System control in a 65 px header (R2-004, R2-079)", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await expect(page).toHaveTitle("particles-canvas – Interactive 3D particle forces sandbox");

    const header = page.getByRole("banner");
    expect(Math.round((await box(header)).height)).toBe(65);

    const theme = header.getByRole("radiogroup", { name: "Theme" });
    await expect(theme.getByRole("radio")).toHaveCount(3);
    await expect(theme.getByRole("radio", { name: "System" })).toBeChecked();
    await theme.getByRole("radio", { name: "Dark" }).check();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect((await page.context().cookies()).find((cookie) => cookie.name === "pixxl-theme")?.value).toBe("dark");

    // back to System, which the old light/dark toggle could not do
    await theme.getByRole("radio", { name: "System" }).check();
    await expect(theme.getByRole("radio", { name: "System" })).toBeChecked();
    expect(errors).toEqual([]);
  });

  test("header brand, workspace, About and footer share one left edge (R2-005)", async ({ page }) => {
    await page.goto("/");
    const left = async (selector: string) => Math.round((await box(page.locator(selector).first())).x);
    const brand = await left(".pixxl-site-header-brand");

    expect(await left(".site-toolbar")).toBe(brand);
    expect(await left("#about h2")).toBe(brand);
    expect(await left(".pixxl-footer-bar-info")).toBe(brand);
  });

  test("the header logo is the app icon, linked home; every icon is served", async ({ page, request }) => {
    await page.goto("/");
    const home = page.getByRole("banner").getByRole("link", { name: "particles-canvas" });
    await expect(home).toHaveAttribute("href", "/");
    await expect(home.locator("img")).toHaveAttribute("src", "/icon.svg");
    await expect(page.locator('head link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1);

    const manifest = await (await request.get("/manifest.webmanifest")).json();
    expect(manifest.icons).toContainEqual(
      expect.objectContaining({ purpose: "maskable", src: "/icon-maskable-512.png" })
    );
    const icons = ["/favicon.ico", "/icon.svg", "/apple-touch-icon.png"];
    for (const path of [...icons, ...manifest.icons.map((icon: { src: string }) => icon.src)]) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
  });

  test("the share image is the 1200×630 house card; Twitter shows it large", async ({ page, request }) => {
    await page.goto("/");
    const url = await page.locator('head meta[property="og:image"]').getAttribute("content");
    await expect(page.locator('head meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    const response = await request.get(new URL(url!).pathname + new URL(url!).search);
    expect(response.headers()["content-type"]).toBe("image/png");
    const png = await response.body();
    // IHDR: width and height, big-endian, at bytes 16–23
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  test("an explicit theme choice also sets the browser UI colour", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.getByRole("banner").getByRole("radiogroup", { name: "Theme" }).getByRole("radio", { name: "Dark" }).check();
    await expect(page.locator('head meta[name="theme-color"]').first()).toHaveAttribute("content", getThemeColors("dark", SITE_ACCENT).background);
  });

  test("the theme cookie shared by the other gtktsc.com sites wins over a stale local choice", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("pixxl-theme", "dark"));
    // as another subdomain would write it (host-only here)
    await page.context().addCookies([{ name: "pixxl-theme", url: page.url(), value: "light" }]);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("footer: credit, licence and source in the gtktsc.com preset (R2-020)", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");

    await expect(footer.getByRole("link", { name: "Bartosz Gryta" })).toHaveAttribute("href", "https://gtktsc.com");
    await expect(footer.getByRole("link", { name: "MIT" })).toHaveAttribute(
      "href",
      "https://github.com/gtktsc/particles-canvas/blob/main/LICENSE",
    );
    await expect(footer.getByRole("link", { name: "Source code" })).toHaveAttribute(
      "href",
      "https://github.com/gtktsc/particles-canvas",
    );
    // the family standard: no extra link rows (the author link is the gtktsc.com link)
    await expect(footer.getByRole("link")).toHaveCount(3);
  });

  test("unknown pages get the house 404 (R2-072, R2-019)", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle("Page not found – particles-canvas");
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
    await expect(page.getByRole("main").getByRole("link", { name: "About this sandbox" })).toHaveAttribute(
      "href",
      "/#about",
    );
  });
});

test.describe("sandbox", () => {
  test("the frame rate never reads 0 while the first reading is taken (R2-070)", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    const frameRate = page.locator(".pixxl-stat", { hasText: "Frame rate" });
    await expect(frameRate).toBeVisible();

    for (let sample = 0; sample < 6; sample += 1) {
      await expect(frameRate).not.toContainText(/Frame rate\s*0\s*fps/);
      await page.waitForTimeout(150);
    }
    await expect(frameRate).toContainText(/Frame rate\s*[1-9]\d*\s*fps/);
    expect(errors).toEqual([]);
  });

  test("the Step button shows the library frame-step icon, not »» (R2-070)", async ({ page }) => {
    await page.goto("/");
    const step = page.getByRole("button", { name: "Step" });
    // StepForwardIcon "▶|" from @pixxl-tools/components/icons
    await expect(step.locator("path")).toHaveAttribute("d", "M5 5v14l10-7zM16 5h3v14h-3z");
  });

  test("controls sit in a side panel on a desktop with a mouse; no sheet trigger", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("complementary", { name: "Controls" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Controls" })).toBeHidden();
    // the workspace fills the first screen below the header
    const canvas = await box(page.locator(".site-canvas"));
    expect(canvas.y + canvas.height).toBeGreaterThan(900 - 40);
  });
});

test.describe("phone", () => {
  test("@phone the canvas leaves room to scroll the page by touch (R2-018)", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    const viewport = page.viewportSize()!;
    const canvas = await box(page.locator(".site-canvas"));

    // was 76–80 % of the screen with `touch-action: none`
    expect(canvas.height / viewport.height).toBeLessThanOrEqual(0.6);

    // a swipe that starts on the canvas flings particles, not the page…
    await swipeUp(page, viewport.width / 2, canvas.y + canvas.height / 2);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    // …one below it scrolls the page
    await swipeUp(page, viewport.width / 2, canvas.y + canvas.height + 40);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("link", { name: "About this sandbox" }).tap();
    await expect(page.getByRole("heading", { level: 2, name: "About particles-canvas" })).toBeInViewport();
    expect(errors).toEqual([]);
  });

  test("@phone the controls sheet opens at 65 % and stays open while the canvas is used (R2-017, R2-074)", async ({
    page,
  }) => {
    await page.goto("/");
    const viewport = page.viewportSize()!;
    const trigger = page.getByRole("button", { name: "Controls" });
    await trigger.tap();

    const sheet = page.getByRole("dialog", { name: "Controls" });
    await expect(sheet).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    // was 365 px of 812 with 108–173 px of content
    await expect.poll(async () => (await box(sheet)).height / viewport.height).toBeGreaterThan(0.6);
    expect((await box(sheet.locator(".pixxl-bottom-sheet-content"))).height).toBeGreaterThan(300);

    // non-modal: the toolbar and the canvas above the sheet still work, and
    // using them does not close it
    await page.getByRole("button", { name: "Pause" }).tap();
    await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
    const canvas = await box(page.locator(".site-canvas"));
    await page.touchscreen.tap(viewport.width / 2, canvas.y + 40);
    await expect(page.locator(".site-canvas")).toBeFocused();
    await expect(sheet).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("@landscape the canvas fits on screen and the controls open as a sheet (R2-070)", async ({ page }) => {
    await page.goto("/");
    const viewport = page.viewportSize()!;
    const canvas = await box(page.locator(".site-canvas"));
    expect(canvas.y + canvas.height).toBeLessThanOrEqual(viewport.height);

    await page.getByRole("button", { name: "Controls" }).tap();
    await expect(page.getByRole("dialog", { name: "Controls" })).toBeVisible();
    // no empty side-panel column next to the canvas
    expect(canvas.width).toBeGreaterThan(viewport.width * 0.9);
  });
});
