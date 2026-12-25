// Frame rate of the hero and services scenes on this machine: node scripts/fps.mjs [base]
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
for (const [w, h] of [
  [1440, 900],
  [1920, 1080],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await page.goto(process.argv[2] || "http://localhost:4310");
  await page.waitForSelector("html[data-gl=on]");
  await page.waitForTimeout(2500);
  for (const id of ["hero", "services"]) {
    await page.evaluate(
      (id) => scrollTo(0, document.getElementById(id).getBoundingClientRect().top + scrollY - 68),
      id,
    );
    await page.waitForTimeout(1500);
    const r = await page.evaluate(
      () =>
        new Promise((done) => {
          const t = [];
          const tick = (n) => (t.push(n), t.length < 240 ? requestAnimationFrame(tick) : done(t));
          requestAnimationFrame(tick);
        }),
    );
    const d = r
      .slice(1)
      .map((v, i) => v - r[i])
      .sort((a, b) => a - b);
    const px = await page.evaluate(() => document.querySelector("[data-scene-canvas] canvas").width / innerWidth);
    console.log(
      w,
      id,
      `${(1000 / (d.reduce((a, b) => a + b) / d.length)).toFixed(0)} fps, 95th ${d[Math.floor(d.length * 0.95)].toFixed(1)}ms, pixel ratio ${px.toFixed(2)}, ${await page.evaluate(() => document.documentElement.dataset.glass)} glass`,
    );
  }
}
console.log(
  "home height at 1920:",
  await browser
    .contexts()[0]
    .pages()[0]
    .evaluate(() => document.documentElement.scrollHeight),
);
await browser.close();
