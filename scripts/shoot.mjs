// Screenshots for visual review: node scripts/shoot.mjs [--base url] [--w 1440,390] [--theme light,dark] [--gl] [--fold] path...
// Pages are captured in parallel. Output goes to .screenshots/.
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args.splice(args.indexOf(`--${n}`), 2)[1] : d);
const flag = (n) => args.includes(`--${n}`) && !!args.splice(args.indexOf(`--${n}`), 1);
const base = opt("base", "http://localhost:3000");
const widths = opt("w", "1440,390").split(",").map(Number);
const themes = opt("theme", "light,dark").split(",");
const wait = Number(opt("wait", 400));
const fold = flag("fold");
const paths = args.length ? args : ["/"];
await mkdir(".screenshots", { recursive: true });

const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
const jobs = paths.flatMap((p) => widths.flatMap((w) => themes.map((t) => ({ p, w, t }))));
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let j; (j = jobs.shift()); ) {
      const page = await browser.newPage({
        viewport: { width: j.w, height: j.w < 700 ? 844 : 900 },
        colorScheme: j.t,
        reducedMotion: fold ? "no-preference" : "reduce",
      });
      page.on("pageerror", (e) => console.log("PAGE ERROR", j.p, e.message));
      page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", j.p, m.text().slice(0, 300)));
      await page.goto(base + j.p, { waitUntil: "load" });
      await page.waitForTimeout(wait);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) console.log("OVERFLOW", j.p, j.w, over);
      const name = `${j.p === "/" ? "home" : j.p.slice(1).replaceAll("/", "_")}-${j.w}-${j.t}`;
      await page.screenshot({ path: `.screenshots/${name}.png`, fullPage: !fold });
      await page.close();
    }
  }),
);
await browser.close();
