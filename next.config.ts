import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// A static export cannot hold a route with no pages, so the clients pages
// (page.case.tsx) become routes only once a case study is approved.
const hasCases = isDev || /approved: true/.test(readFileSync("content/case-studies.ts", "utf8"));

// Security headers, caching and the 404 page are set in public/.htaccess.
const nextConfig: NextConfig = {
  output: "export",
  // Folders with an index.html work on any web server without rewrite rules.
  trailingSlash: true,
  // `page.dev.tsx` files (the /lab routes) are only routes in development.
  pageExtensions: [...(isDev ? ["dev.tsx"] : []), ...(hasCases ? ["case.tsx"] : []), "tsx", "ts"],
  turbopack: { root: __dirname },
  agentRules: false,
  devIndicators: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
