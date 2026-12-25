// Renders the fallback images in public/stills from the real scenes.
// Needs the dev server: npm run dev, then npm run stills [-- name-prefix]
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BASE_URL || "http://localhost:4310";
const only = process.argv[2] || "";
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
await Promise.all(
  ["light", "dark"].map(async (theme) => {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1.5,
      reducedMotion: "reduce",
    });
    await page.addInitScript((t) => localStorage.setItem("axiim-theme", t), theme);
    await page.goto(`${base}/lab`);
    await page.addStyleTag({ content: ".site-header{display:none!important}" });
    await page.waitForSelector("html[data-gl=on]");
    for (const slot of await page.locator(".lab").all()) {
      const src = await slot.locator(".still-light").getAttribute("src");
      if (!src.startsWith(`/stills/${only}`)) continue;
      // Tall scenes do not fit one screen, so the window grows for them.
      const { height } = await slot.boundingBox();
      await page.setViewportSize({ width: 1440, height: Math.max(1000, Math.ceil(height)) });
      await slot.evaluate((e) => e.scrollIntoView({ block: "start", behavior: "instant" }));
      await page.waitForTimeout(1000);
      await sharp(await slot.screenshot())
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(`public${src.replace("light", theme)}`);
    }
  }),
);
await browser.close();
