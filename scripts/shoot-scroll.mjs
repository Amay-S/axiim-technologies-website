// Captures the home page sequence: node scripts/shoot-scroll.mjs [--w 1440] [--h 900] [--theme light,dark] [--base url]
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const width = +opt("w", 1440),
  height = +opt("h", 900),
  base = opt("base", "http://localhost:4310");
await mkdir(".screenshots", { recursive: true });
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
await Promise.all(
  opt("theme", "light,dark")
    .split(",")
    .map(async (theme) => {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme: theme });
      page.on("console", (m) => m.type() === "error" && console.log(theme, m.text().slice(0, 300)));
      page.on("pageerror", (e) => console.log(theme, e.message));
      await page.goto(base);
      await page.waitForSelector("html[data-gl]", { timeout: 15000 });
      await page.waitForTimeout(2200);
      const stops = await page.evaluate(() => {
        const top = (s) => document.querySelector(s).getBoundingClientRect().top + scrollY;
        const h = innerHeight,
          tr = document.querySelector(".services-track"),
          t = top(".services-track"),
          span = tr.offsetHeight - h;
        const p = [...document.querySelectorAll("[data-principle]")].map(
          (e) => e.getBoundingClientRect().top + scrollY - h * 0.25,
        );
        return [
          0,
          top("#trust") - h * 0.15,
          t - h * 0.35,
          ...[0, 1, 2, 3, 4, 5].map((i) => t + ((i + 0.6) / 6) * span),
          top("#work") - h * 0.5,
          p[0],
          p[1],
          p[3],
          top("#closing") - h * 0.55,
          top("#closing") - h * 0.1,
          1e6,
        ];
      });
      const shots = [];
      for (const y of stops) {
        await page.evaluate((y) => scrollTo(0, y), y);
        await page.waitForTimeout(1500);
        shots.push(
          await sharp(await page.screenshot())
            .resize({ width: 640 })
            .toBuffer(),
        );
      }
      const h = Math.round((640 * height) / width),
        rows = Math.ceil(shots.length / 4);
      await sharp({ create: { width: 4 * 650, height: rows * (h + 10), channels: 3, background: "#888" } })
        .composite(shots.map((input, i) => ({ input, left: (i % 4) * 650, top: Math.floor(i / 4) * (h + 10) })))
        .png()
        .toFile(`.screenshots/_scroll-${width}-${theme}.png`);
    }),
);
await browser.close();
