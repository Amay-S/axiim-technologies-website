import { defineConfig, devices } from "@playwright/test";

// Tests run against the production build: npm run build && npm test
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  timeout: 30_000,
  use: { baseURL: "http://localhost:4311", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: /(home|browsers)\.spec/ },
    {
      // These check live 3D and menus with 3D in them, so this project uses the GPU.
      name: "gpu",
      testMatch: /(home|browsers)\.spec/,
      use: {
        ...devices["Desktop Chrome"],
        channel: "chromium",
        launchOptions: { args: ["--enable-gpu", ...(process.platform === "darwin" ? ["--use-angle=metal"] : [])] },
      },
    },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testMatch: /(browsers|contact)\.spec/ },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: /(browsers|contact)\.spec/ },
    { name: "iphone", use: { ...devices["iPhone 15"] }, testMatch: /(browsers|contact)\.spec/ },
  ],
  webServer: {
    // Apache with the site's own .htaccess, as on the live server.
    command: "node scripts/serve.mjs --port 4311",
    url: "http://localhost:4311",
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 3000 },
  },
});
