import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import sharp from "sharp";

/** Allows 3D in test browsers that have no GPU, so the live scenes are used. */
const allowSoftware3D = (page: Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, o?: object) {
      return original.call(this, type, { ...o, failIfMajorPerformanceCaveat: false }) as never;
    } as never;
  });

test("services fit one screen and switch by mouse, click and arrow keys", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const section = page.locator("#services");
  expect((await section.boundingBox())!.height).toBeLessThanOrEqual(900);
  const name = (n: string) => section.getByRole("button", { name: n });
  const panel = (slug: string) => page.locator(`#panel-${slug}`);
  await expect(name("Product engineering")).toHaveAttribute("aria-expanded", "true");
  await expect(panel("product-engineering")).toBeVisible();
  await expect(panel("data-ai")).toBeHidden();
  await name("Data & AI").hover();
  await expect(panel("data-ai")).toBeVisible({ timeout: 500 });
  await expect(panel("product-engineering")).toBeHidden();
  await name("Data & AI").click();
  await page.keyboard.press("ArrowDown");
  await expect(name("Staff augmentation")).toBeFocused();
  await expect(panel("staff-augmentation")).toBeVisible();
  await page.keyboard.press("End");
  await expect(panel("support-maintenance")).toBeVisible();
});

test("services are an accordion on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const button = page.locator("#services").getByRole("button", { name: "Cloud & DevOps" });
  await button.click();
  await expect(page.locator("#panel-cloud-devops")).toBeVisible();
  await expect(page.locator("#panel-product-engineering")).toBeHidden();
  await button.click();
  await expect(page.locator("#panel-cloud-devops")).toBeHidden();
});

test("hero labels point at the layers and link to the services", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await allowSoftware3D(page);
  await page.goto("/");
  await expect(page.locator("[data-layer][data-ready]")).toHaveCount(6, { timeout: 30_000 });
  // Once the layers have settled, every label is fully on screen.
  const rightmost = () =>
    page.locator("[data-layer] a").evaluateAll((all) => Math.max(...all.map((a) => a.getBoundingClientRect().right)));
  await expect.poll(rightmost).toBeLessThanOrEqual(1440);
  await page.locator("[data-layer='3'] a").click();
  await expect(page).toHaveURL(/\/services\/data-ai\/$/);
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
  // Each area holds nothing but the object, so a flat color means it is missing.
  const spread = async (x: number, y: number) => {
    const png = await page.screenshot({ clip: { x, y, width: 300, height: 250 } });
    return Math.max(...(await sharp(png).stats()).channels.map((c) => c.stdev));
  };
  for (const [selector, x, y] of [
    ["#services", 60, 330],
    ["#hero", 760, 330],
    ["#services", 60, 330],
  ] as const) {
    await page.locator(selector).evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY - 68));
    await expect.poll(() => spread(x, y), { message: selector, timeout: 10_000 }).toBeGreaterThan(8);
  }
});

test("services come straight after the hero, and the page is not overlong", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  expect(await page.locator("main section[id]").evaluateAll((all) => all.map((s) => s.id))).toEqual([
    "hero",
    "services",
    "engage",
    "deliver",
    "closing",
  ]);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(7200);
});

test("with reduced motion, no old frame stays behind after a jump", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await allowSoftware3D(page);
  await page.goto("/services/");
  await page.waitForSelector("html[data-gl=on]", { timeout: 20_000 });
  await page.locator("#problems-title").evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY - 68));
  await page.waitForTimeout(800);
  const shown = await page.screenshot();
  await page.addStyleTag({ content: "[data-scene-canvas]{visibility:hidden}" });
  expect(shown.equals(await page.screenshot())).toBe(true);
});

for (const theme of ["light", "dark"] as const)
  test(`hero labels and services panel pass axe in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((t) => localStorage.setItem("axiim-theme", t), theme);
    await page.goto("/");
    await expect(page.locator("[data-layer][data-ready]")).toHaveCount(6, { timeout: 15_000 });
    const check = async (state: string) => {
      await page.waitForTimeout(700); // fades finish
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`),
        state,
      ).toEqual([]);
    };
    await check("settled");
    await page.locator("[data-layer='2'] a").focus();
    await check("one layer lit");
    await page.getByRole("button", { name: "Services" }).press("Enter");
    await expect(page.locator("#services-menu")).toBeVisible();
    await check("panel open");
  });
