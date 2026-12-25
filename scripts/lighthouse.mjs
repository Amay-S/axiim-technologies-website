// Lighthouse, mobile preset, against a running production server: node scripts/lighthouse.mjs [url] [path...]
// Pages run one at a time on purpose: parallel runs compete for the CPU and give false scores.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
const [base = "http://localhost:4320", ...paths] = process.argv.slice(2);
mkdirSync(".lighthouse", { recursive: true });
for (const p of paths.length ? paths : ["/", "/services/", "/services/data-ai/", "/process/", "/about/", "/contact/"]) {
  const out = `.lighthouse/${p.replaceAll("/", "_")}.json`;
  execFileSync(
    "npx",
    [
      "lighthouse",
      base + p,
      "--quiet",
      "--output=json",
      `--output-path=${out}`,
      "--chrome-flags=--headless=new --use-angle=metal --enable-gpu",
    ],
    { stdio: "ignore", env: { ...process.env, CHROME_PATH: chromium.executablePath() } },
  );
  const r = JSON.parse(readFileSync(out, "utf8"));
  const v = (id) => r.audits[id]?.displayValue;
  const lcp = JSON.stringify(r.audits["lcp-breakdown-insight"]?.details ?? {}).match(/"selector":"([^"]+)"/)?.[1];
  console.log(
    p.padEnd(22),
    Object.values(r.categories)
      .map((c) => `${c.title} ${Math.round(c.score * 100)}`)
      .join(" | "),
    `| LCP ${v("largest-contentful-paint")} (${lcp}) CLS ${v("cumulative-layout-shift")} TBT ${v("total-blocking-time")}`,
  );
  const bad = Object.values(r.audits)
    .filter((a) => a.score === 0 && a.scoreDisplayMode === "binary")
    .map((a) => a.id);
  if (bad.length) console.log("   failing:", bad.join(", "));
}
