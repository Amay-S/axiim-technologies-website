import { expect, type Page, test } from "@playwright/test";
import sharp from "sharp";

/** Allows 3D in test browsers that have no GPU, so the pinned layout is used. */
const allowSoftware3D = (page: Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, o?: object) {
      return original.call(this, type, { ...o, failIfMajorPerformanceCaveat: false }) as never;
    } as never;
  });

test("services follow the scroll and can be reached by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await allowSoftware3D(page);
  await page.goto("/");
  await page.waitForSelector("html[data-gl]", { timeout: 25_000 });
  const track = page.locator(".services-track");
  const row = (i: number) => page.locator(`[data-service="${i}"]`);
  for (const i of [0, 3, 5]) {
    await track.evaluate((el, i) => {
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo(0, top + ((i + 0.5) / 6) * ((el as HTMLElement).offsetHeight - innerHeight));
    }, i);
    await expect(row(i)).toHaveAttribute("data-active", "true");
    await expect(row(i).locator(".service-body p").first()).toBeInViewport();
  }
  await row(1).getByRole("link").first().focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(row(1)).toHaveAttribute("data-active", "true");
});

test("skip link moves focus to the content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("the object is drawn after a long scroll jump", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1100, height: 700 });
  await allowSoftware3D(page);
  await page.goto("/");
  await page.waitForSelector("html[data-gl=on]", { timeout: 40_000 });
  // The right-hand side holds nothing but the object, so a flat color means it is missing.
  const spread = async () => {
    const png = await page.screenshot({ clip: { x: 620, y: 150, width: 400, height: 400 } });
    return Math.max(...(await sharp(png).stats()).channels.map((c) => c.stdev));
  };
  for (const [selector, at] of [[".services-track", 0.45], ["#principles", 0.3], [".services-track", 0.2], ["#hero", 0]] as const) {
    await page.locator(selector).evaluate((el, at) => {
      scrollTo(0, el.getBoundingClientRect().top + scrollY + (el as HTMLElement).offsetHeight * at);
    }, at);
    await expect.poll(spread, { message: `${selector} at ${at}`, timeout: 10_000 }).toBeGreaterThan(8);
  }
});
