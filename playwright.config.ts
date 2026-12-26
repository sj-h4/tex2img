import { defineConfig } from "@playwright/test";

const baseURL = `http://127.0.0.1:4173${process.env.PAGES_BASE_PATH || ""}/`;

export default defineConfig({
  testDir: "./tests",
  forbidOnly: !!process.env.CI,
  use: { baseURL, browserName: "chromium", trace: "retain-on-failure" },
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1",
    cwd: process.env.TEST_SITE_ROOT || "out",
    url: baseURL,
    stderr: "ignore",
  },
});
