// Renders the fallback images in public/stills from the real scenes.
// Needs the dev server: npm run dev, then npm run stills [-- /lab/glass]
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BASE_URL || "http://localhost:4310";
const pages = process.argv[2] ? [process.argv[2]] : ["/lab", "/lab/glass"];
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
for (const path of pages)
  await Promise.all(
    ["light", "dark"].map(async (theme) => {
      const page = await browser.newPage({
        viewport: { width: 1440, height: path === "/lab" ? 2300 : 900 },
        deviceScaleFactor: path === "/lab" ? 2 : 1.5,
        reducedMotion: "reduce",
      });
      await page.addInitScript((t) => localStorage.setItem("axiim-theme", t), theme);
      await page.goto(`${base}${path}`);
      await page.addStyleTag({
        content: "html,body{background:transparent!important}.site-header{display:none!important}",
      });
      await page.waitForSelector("html[data-gl=on]");
      await page.waitForTimeout(path === "/lab" ? 3000 : 500);
      for (const slot of await page.locator(".lab").all()) {
        if (path !== "/lab") {
          await slot.scrollIntoViewIfNeeded();
          await page.waitForTimeout(1200);
        }
        const src = await slot.locator(".still-light").getAttribute("src");
        const png = await slot.screenshot({ omitBackground: path === "/lab" });
        await sharp(png)
          .resize({ width: path === "/lab" ? 800 : 1600, withoutEnlargement: true })
          .webp({ quality: 80, alphaQuality: 90 })
          .toFile(`public${src.replace("light", theme)}`);
      }
      await page.close();
    }),
  );
await browser.close();
