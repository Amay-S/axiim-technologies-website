// Renders the fallback images in public/stills from the real scenes.
// Needs the dev server: npm run dev, then npm run stills
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BASE_URL || "http://localhost:4310";
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
await Promise.all(
  ["light", "dark"].map(async (theme) => {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 2300 },
      deviceScaleFactor: 2,
      colorScheme: theme,
      reducedMotion: "reduce",
    });
    await page.goto(`${base}/lab`);
    await page.addStyleTag({ content: "html,body{background:transparent!important}" });
    await page.waitForSelector("html[data-gl=on]");
    await page.waitForTimeout(3000);
    for (const slot of await page.locator(".lab").all()) {
      const src = await slot.locator(".still-light").getAttribute("src");
      const png = await slot.screenshot({ omitBackground: true });
      await sharp(png)
        .resize({ width: 800 })
        .webp({ quality: 82, alphaQuality: 90 })
        .toFile(`public${src.replace("light", theme)}`);
    }
    await page.close();
  }),
);
await browser.close();
