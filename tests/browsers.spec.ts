import { expect, test } from "@playwright/test";
import { routes } from "./routes";

// One test per page, so the browsers can work through them in parallel.
for (const route of routes)
  test(`${route} loads without errors or horizontal scrolling`, async ({ page, isMobile }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(route);
    for (const width of isMobile ? [0] : [360, 390, 768, 1024, 1440, 1920]) {
      if (width) await page.setViewportSize({ width, height: 900 });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `at ${width}`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });

test("theme: follows the system, remembers a choice, never flashes", async ({ page, isMobile }) => {
  test.skip(isMobile, "covered by the menu test");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByLabel("Color theme").first().selectOption("light");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.addInitScript(() => {
    document.addEventListener("readystatechange", () => {
      (window as unknown as { early?: string }).early ??= document.documentElement.dataset.theme;
    });
  });
  await page.goto("/about");
  expect(await page.evaluate(() => (window as unknown as { early?: string }).early)).toBe("light");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#F3F5F6");
  await page.getByLabel("Color theme").first().selectOption("system");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("mobile menu opens, sets the theme, closes and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await menu.getByText("Dark").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await menu.getByRole("link", { name: "Process" }).click();
  await expect(page).toHaveURL(/\/process$/);
  await expect(menu).toBeHidden();
});

test("the 3D decision settles: a live scene, or stills in its place", async ({ page }) => {
  await page.goto("/services/data-ai");
  await expect(page.locator("html")).toHaveAttribute("data-gl", /on|off/, { timeout: 20_000 });
  if ((await page.locator("html").getAttribute("data-gl")) === "off")
    await expect(page.locator("header .still-light").first()).toBeVisible();
  else await expect(page.locator("[data-scene-canvas] canvas")).toBeAttached();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all content is readable", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Embed senior engineers, tech leads")).toBeVisible();
    await expect(page.getByText("Ready to build with Axiim?")).toBeVisible();
  });
});
