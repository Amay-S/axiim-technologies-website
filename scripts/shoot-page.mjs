// Whole pages as a visitor sees them: scrolls a normal window and joins the screens, so the shared
// 3D canvas and screen-height sections are right. node scripts/shoot-page.mjs [--base] [--w] [--theme] path...
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args.splice(args.indexOf(`--${n}`), 2)[1] : d);
const base = opt("base", "http://localhost:4310");
const widths = opt("w", "1440").split(",").map(Number);
const themes = opt("theme", "dark,light").split(",");
await mkdir(".screenshots", { recursive: true });

const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
const jobs = args.flatMap((p) => widths.flatMap((w) => themes.map((t) => ({ p, w, t }))));
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let j; (j = jobs.shift());) {
      const h = j.w < 700 ? 844 : j.w > 1600 ? 1080 : 900;
      const page = await browser.newPage({ viewport: { width: j.w, height: h }, reducedMotion: "reduce" });
      await page.addInitScript((t) => localStorage.setItem("axiim-theme", t), j.t);
      page.on("pageerror", (e) => console.log("PAGE ERROR", j.p, e.message));
      page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", j.p, m.text().slice(0, 300)));
      await page.goto(base + j.p);
      await page.waitForSelector("html[data-gl]", { timeout: 15000 }).catch(() => console.log("no 3D", j.p));
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) console.log("OVERFLOW", j.p, j.w, over);
      const parts = [];
      for (let y = 0; y < total; y += h) {
        const top = Math.max(0, Math.min(y, total - h));
        await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), top);
        if (y) await page.addStyleTag({ content: ".site-header{visibility:hidden!important}" });
        await page.waitForTimeout(y ? 700 : 1300);
        parts.push({ input: await page.screenshot(), left: 0, top });
      }
      const name = `${j.p.replaceAll("/", "") ? j.p.replace(/^\/|\/$/g, "").replaceAll("/", "_") : "home"}-${j.w}-${j.t}`;
      await sharp({ create: { width: j.w, height: Math.max(total, h), channels: 3, background: "#888" } })
        .composite(parts)
        .png()
        .toFile(`.screenshots/${name}.png`);
      console.log(name, total);
      await page.close();
    }
  }),
);
await browser.close();
