// Hero and services at real viewport size: node scripts/shoot-top.mjs [--w 1440] [--h 900] [--theme dark,light] [--base url] [--active 3]
import { chromium } from "@playwright/test";
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const width = +opt("w", 1440),
  height = +opt("h", 900),
  active = +opt("active", 0);
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
await Promise.all(
  opt("theme", "dark,light")
    .split(",")
    .map(async (theme) => {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme: "light" });
      await page.addInitScript((t) => localStorage.setItem("axiim-theme", t), theme);
      page.on("console", (m) => m.type() === "error" && console.log(theme, m.text().slice(0, 500)));
      page.on("pageerror", (e) => console.log(theme, e.message));
      await page.goto(opt("base", "http://localhost:4310"));
      await page.waitForSelector("html[data-gl]", { timeout: 20000 });
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `.screenshots/hero-${width}-${theme}.png` });
      await page.evaluate(() =>
        scrollTo(
          0,
          document.querySelector("#services").getBoundingClientRect().top + scrollY - (innerWidth < 1024 ? 0 : 68),
        ),
      );
      if (active) await page.locator(".showcase-name").nth(active).click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `.screenshots/services-${width}-${theme}.png` });
    }),
);
await browser.close();
