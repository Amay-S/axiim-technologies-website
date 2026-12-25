import { expect, test } from "@playwright/test";
import { get } from "node:http";
import { readdirSync } from "node:fs";

// public/.htaccess, tested on a real Apache.
const HOST = { hostname: "127.0.0.1", port: 4311 };
const raw = (path: string, headers = {}) =>
  new Promise<{ status: number; location?: string }>((resolve, reject) =>
    get({ ...HOST, path, headers }, (r) => {
      r.resume();
      resolve({ status: r.statusCode!, location: r.headers.location });
    }).on("error", reject),
  );

test("unknown addresses get the branded page with a real 404", async ({ page, request }) => {
  for (const path of ["/does-not-exist", "/lab/", "/clients/northline-retail/", "/services/nope/"])
    expect((await request.get(path)).status(), path).toBe(404);
  await page.goto("/does-not-exist/deeper");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This part is missing.");
});

test("security headers are on pages, files and errors", async ({ request }) => {
  const script = `/_next/static/${readdirSync("out/_next/static", { recursive: true, encoding: "utf8" }).find((f) => f.endsWith(".js"))}`;
  for (const path of ["/", script, "/does-not-exist"]) {
    const h = (await request.get(path)).headers();
    expect(h["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["strict-transport-security"], path).toContain("max-age=31536000");
    expect(h["referrer-policy"], path).toBeTruthy();
    expect(h["permissions-policy"], path).toContain("camera=()");
    expect(h["x-powered-by"], path).toBeUndefined();
  }
  expect((await request.get(script)).headers()["cache-control"]).toContain("immutable");
});

test("pages are always checked for a new version, images are kept for a day", async ({ request }) => {
  for (const path of ["/", "/about/", "/sitemap.xml", "/manifest.webmanifest"])
    expect((await request.get(path)).headers()["cache-control"], path).toBe("no-cache");
  expect((await request.get("/stills/hero-dark.webp")).headers()["cache-control"]).toBe("public, max-age=86400");
});

test("hidden files and folder lists are not served", async () => {
  for (const path of ["/.htaccess", "/.git/config", "/.env", "/stills/.hidden"])
    expect((await raw(path)).status, path).toBe(404);
  expect((await raw("/stills/")).status).toBeGreaterThanOrEqual(403);
  expect((await raw("/axiim-config.php")).status).toBe(404);
  expect((await raw("/../axiim-config.php")).status).toBeGreaterThanOrEqual(400);
});

test("the clients page is off, and its old address leads home", async ({ page, request }) => {
  const { status, location } = await raw("/clients/");
  expect(status).toBe(302);
  expect(new URL(location!).pathname).toBe("/");
  expect(await request.get("/sitemap.xml").then((r) => r.text())).not.toContain("clients");
  await page.goto("/");
  await expect(page.locator('a[href^="/clients"]')).toHaveCount(0);
});

test("the live domain has one address: https, without www", async () => {
  const to = (path: string) => ({ status: 301, location: `https://axiimtechnologies.com${path}` });
  expect(await raw("/about/", { host: "axiimtechnologies.com" })).toEqual(to("/about/"));
  expect(await raw("/about/", { host: "www.axiimtechnologies.com" })).toEqual(to("/about/"));
  const secure = { "x-forwarded-proto": "https" };
  expect(await raw("/about/", { host: "www.axiimtechnologies.com", ...secure })).toEqual(to("/about/"));
  expect((await raw("/about/", { host: "axiimtechnologies.com", ...secure })).status).toBe(200);
  expect((await raw("/about")).status).toBe(301);
});
