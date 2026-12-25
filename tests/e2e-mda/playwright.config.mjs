import os from "node:os";
import path from "node:path";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  // Explicit: the default pattern would also collect the node:test unit suite.
  testMatch: "mda-multirole.spec.mjs",
  // Failure artifacts can show business data, and Playwright writes Markdown
  // error contexts that validate_knowledge.py would scan: keep them off the repo.
  outputDir: process.env.CASEFLOW_OUTPUT_DIR || path.join(os.tmpdir(), "caseflow-e2e-mda"),
  timeout: 120_000,
  expect: { timeout: 25_000 },
  // One isolated context at a time; a retry could mask a real failure.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  // JSON only: console reporters would print unsanitized URLs from errors.
  reporter: [
    ["json", { outputFile: process.env.CASEFLOW_RAW_REPORT || "test-results/raw-results.json" }],
  ],
  use: {
    trace: "off",
    video: "off",
    screenshot: "only-on-failure",
    navigationTimeout: 60_000,
    actionTimeout: 20_000,
  },
});
