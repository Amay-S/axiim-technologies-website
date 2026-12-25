import { expect, test } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { routes } from "./routes";

const CLIENTS = ["Northline", "Harbor Health", "VoltGrid", "Ledgerly", "Cascade Logistics", "Brightpath"];

test("every page has unique metadata, one h1, a social image and no broken links", async ({ request }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const links = new Set<string>();
  for (const route of routes) {
    const res = await request.get(route);
    expect(res.status(), route).toBe(200);
    const html = await res.text();
    const get = (re: RegExp) => html.match(re)?.[1] ?? "";
    titles.add(get(/<title>(.*?)<\/title>/));
    descriptions.add(get(/<meta name="description" content="(.*?)"/));
    expect(get(/<link rel="canonical" href="(.*?)"/), route).toBe(`https://axiimtechnologies.com${route}`);
    expect(html.match(/<h1[ >]/g), route).toHaveLength(1);
    links.add(new URL(get(/<meta property="og:image" content="(.*?)"/)).pathname);
    for (const m of html.matchAll(/href="(\/[^"#]*)"/g)) links.add(m[1]!.replaceAll("&amp;", "&"));
    expect(html, route).not.toContain('href="#"');
  }
  expect(titles.size).toBe(routes.length);
  expect(descriptions.size).toBe(routes.length);
  for (const l of links) expect((await request.get(l)).status(), l).toBe(200);
});

test("heading levels never skip", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const levels = await page
      .locator("main :is(h1,h2,h3,h4)")
      .evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    levels.forEach((l, i) => expect(l - (levels[i - 1] ?? 0), `${route} heading ${i}`).toBeLessThanOrEqual(1));
  }
});

test("unapproved case studies are absent from production", async ({ request }) => {
  for (const route of [...routes, "/sitemap.xml"]) {
    const html = await (await request.get(route)).text();
    for (const c of [...CLIENTS, "Unapproved", "Trusted across", "Industries we serve", "FinTech"])
      expect(html, `${route}: ${c}`).not.toContain(c);
  }
});

test("no file in the build holds an unapproved name, result or claim", () => {
  const { status, stderr } = spawnSync("node", ["scripts/check-output.mjs"], { encoding: "utf8" });
  expect(stderr).toBe("");
  expect(status).toBe(0);
});

test("robots, sitemap and manifest", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap.xml");
  expect((await (await request.get("/sitemap.xml")).text()).match(/<loc>/g)).toHaveLength(routes.length);
  expect((await request.get("/manifest.webmanifest")).ok()).toBe(true);
});

test("structured data parses", async ({ page }) => {
  await page.goto("/services/data-ai");
  const data = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(data.map((d) => JSON.parse(d)["@type"]).sort()).toEqual(["BreadcrumbList", "Organization", "Service"]);
});
