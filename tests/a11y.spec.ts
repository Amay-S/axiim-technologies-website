import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { routes } from "./routes";

/** Dark is the default whatever the system says, so the theme is set the way a visitor sets it. */
const setTheme = (page: Page, theme: string) =>
  page.addInitScript((t) => localStorage.setItem("axiim-theme", t), theme);

for (const theme of ["light", "dark"] as const)
  for (const width of [1440, 390])
    test.describe(`${theme} ${width}`, () => {
      test.use({ viewport: { width, height: 900 } });
      for (const route of routes)
        test(`axe ${route}`, async ({ page }) => {
          await setTheme(page, theme);
          await page.goto(route);
          await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
          const { violations } = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
            .analyze();
          expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
        });
    });

test("form errors pass in both themes", async ({ page }) => {
  for (const theme of ["light", "dark"] as const) {
    await setTheme(page, theme);
    await page.goto("/contact/");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Enter your name.")).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  }
});
