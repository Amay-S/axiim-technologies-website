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
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over, `at ${width}`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });

test("theme: dark for every new visitor, remembers a choice, never flashes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    document.addEventListener("readystatechange", () => {
      (window as unknown as { early?: string }).early ??= document.documentElement.dataset.theme;
    });
  });
  const early = () => page.evaluate(() => (window as unknown as { early?: string }).early);
  await page.goto("/");
  expect(await early()).toBe("dark");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0A0E14");
  const button = page.getByRole("button", { name: "Switch to light theme" });
  const box = (await button.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await button.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.goto("/about/");
  expect(await early()).toBe("light");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#F3F5F6");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("mobile menu opens, closes and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Data & AI" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await menu.getByRole("link", { name: "Process" }).click();
  await expect(page).toHaveURL(/\/process\/$/);
  await expect(menu).toBeHidden();
});

test("services panel works by keyboard, mouse and touch", async ({ page, isMobile }) => {
  test.skip(isMobile, "small screens use the full-screen menu");
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/about/");
  const button = page.getByRole("button", { name: "Services" });
  const link = page.locator("#services-menu").getByRole("link", { name: /^Cloud & DevOps/ });
  await expect(link).toBeHidden();
  // Repeats only until the page has become interactive.
  await expect(async () => {
    await button.press("Enter");
    await expect(link).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await link.focus();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect(button).toBeFocused();
  await button.hover();
  await expect(link).toBeVisible();
  await page.mouse.move(720, 880);
  await expect(link).toBeHidden();
  // A tap opens it and a second tap closes it.
  const tap = () =>
    button.evaluate((el) => {
      el.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "touch" }));
      el.dispatchEvent(new PointerEvent("click", { pointerType: "touch", detail: 1, bubbles: true }));
    });
  await tap();
  await expect(link).toBeVisible();
  await tap();
  await expect(link).toBeHidden();
  await button.hover();
  await link.click();
  await expect(page).toHaveURL(/\/services\/cloud-devops\/$/);
  await expect(link).toBeHidden();
});

test("the 3D decision settles: a live scene, or stills in its place", async ({ page }) => {
  await page.goto("/services/data-ai/");
  await expect(page.locator("html")).toHaveAttribute("data-gl", /on|off/, { timeout: 20_000 });
  if ((await page.locator("html").getAttribute("data-gl")) === "off")
    await expect(page.locator(".stage .still-dark").first()).toBeVisible();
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
