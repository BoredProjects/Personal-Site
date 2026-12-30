import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the Chrome already on the machine, so there is no browser to download
    channel: "chrome",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 650 } }, testIgnore: /phone/ },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" }, testMatch: /phone/ },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
    // Always a fresh build: an already running server might have tracking on
    reuseExistingServer: false,
    // Blank ID = tracking off, so test runs never show up in Umami
    env: { NEXT_PUBLIC_UMAMI_WEBSITE_ID: "" },
  },
});
