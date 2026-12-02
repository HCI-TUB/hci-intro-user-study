// Run headless Chromium against the production build mounted below a sub-path.
import { defineConfig } from "@playwright/test";

const origin = "http://127.0.0.1:4175";

export default defineConfig({
  testDir: "./tests",
  outputDir: "test-results/artifacts",
  use: {
    baseURL: origin + "/consent-gauntlet/",
    viewport: { width: 1280, height: 900 },
  },
  webServer: {
    command: "node tests/static.js",
    url: origin + "/consent-gauntlet/",
  },
});
