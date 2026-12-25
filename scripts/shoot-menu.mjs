// Services panel, a lit hero layer and the mobile menu: node scripts/shoot-menu.mjs [--base url]
import { chromium } from "@playwright/test";
const args = process.argv.slice(2);
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "http://localhost:4310";
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
const open = async (theme, width, height) => {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("pageerror", (e) => console.log(theme, e.message));
  page.on("console", (m) => m.type() === "error" && console.log(theme, m.text().slice(0, 400)));
  await page.addInitScript((t) => localStorage.setItem("axiim-theme", t), theme);
  page.setDefaultTimeout(8000);
  await page.goto(base);
  await page.waitForSelector("html[data-gl=on]", { timeout: 20000 });
  await page.waitForTimeout(1800);
  return page;
};
await Promise.all(
  ["dark", "light"].map(async (theme) => {
    const page = await open(theme, 1440, 900);
    await page.locator("[data-layer='2'] a").hover();
    await page.waitForTimeout(900);
    await page.screenshot({ path: `.screenshots/layer-${theme}.png` });
    await page.getByRole("button", { name: "Services" }).hover();
    await page.waitForTimeout(400);
    await page.locator(".mega-link").nth(3).hover();
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `.screenshots/mega-${theme}.png` });
    const phone = await open(theme, 390, 844);
    await phone.getByRole("button", { name: "Menu" }).click();
    await phone.waitForTimeout(500);
    await phone.screenshot({ path: `.screenshots/menu-${theme}.png` });
  }),
);
await browser.close();
