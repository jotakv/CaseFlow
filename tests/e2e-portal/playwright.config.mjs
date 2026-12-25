import os from "node:os";
import path from "node:path";
import { defineConfig } from "@playwright/test";

const outputDir = process.env.CASEFLOW_PORTAL_OUTPUT_DIR
  ? path.resolve(process.env.CASEFLOW_PORTAL_OUTPUT_DIR)
  : path.join(os.tmpdir(), "caseflow-portal-playwright");

const reportFile = process.env.CASEFLOW_PORTAL_RAW_REPORT
  ? path.resolve(process.env.CASEFLOW_PORTAL_RAW_REPORT)
  : path.join("test-results", "raw-results.json");

export default defineConfig({
  testDir: ".",
  testMatch: "portal-isolation.spec.mjs",
  workers: 1,
  fullyParallel: false,
  retries: 0,
  outputDir,
  reporter: [["json", { outputFile: reportFile }]],
  use: {
    trace: "off",
    video: "off",
    screenshot: "only-on-failure"
  }
});
