// Interactive sign-in for one synthetic persona. A human completes Entra ID/MFA
// in the visible window; this script never sees, asks for or prints credentials.
//
//   node auth-bootstrap.mjs --persona <ALIAS> --auth-dir <dir outside any Git repo>
//
// The app URL is read from CASEFLOW_MDA_URL and is never logged.
import fs from "node:fs";
import path from "node:path";
import { sanitizeText } from "./sanitize-report.mjs";

const PERSONAS = [
  "SYN_OFFICER",
  "SYN_REVIEWER",
  "SYN_APPROVER",
  "SYN_ADMIN",
  "SYN_TECH",
  "SYN_BASIC_ONLY",
];
const LOGIN_TIMEOUT_MS = 10 * 60_000;
const POLL_MS = 2_000;

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const name = { "--persona": "persona", "--auth-dir": "authDir" }[argv[i]];
    if (!name || !argv[i + 1]) {
      throw new Error("Usage: node auth-bootstrap.mjs --persona <ALIAS> --auth-dir <dir>");
    }
    args[name] = argv[i + 1];
  }
  if (!PERSONAS.includes(args.persona)) {
    throw new Error(`--persona must be one of: ${PERSONAS.join(", ")}`);
  }
  if (!args.authDir) throw new Error("--auth-dir is required");
  return args;
}

/** Resolves dir through symlinks and rejects it if any ancestor is a Git repo. */
function resolveOutsideGit(dir) {
  let existing = path.resolve(dir);
  const missing = [];
  while (!fs.existsSync(existing)) {
    const parent = path.dirname(existing);
    if (parent === existing) throw new Error("--auth-dir has no existing ancestor");
    missing.unshift(path.basename(existing));
    existing = parent;
  }
  const resolved = path.join(fs.realpathSync(existing), ...missing);
  for (let current = resolved; ; current = path.dirname(current)) {
    // ".git" is a file, not a directory, in worktrees and submodules.
    if (path.basename(current).toLowerCase() === ".git" || fs.existsSync(path.join(current, ".git"))) {
      throw new Error("--auth-dir must not be inside a Git repository");
    }
    if (path.dirname(current) === current) return resolved;
  }
}

function readAppUrl() {
  const value = process.env.CASEFLOW_MDA_URL;
  if (!value) throw new Error("CASEFLOW_MDA_URL is not set");
  if (!URL.canParse(value) || new URL(value).protocol !== "https:") {
    throw new Error("CASEFLOW_MDA_URL must be a valid https URL");
  }
  return new URL(value);
}

/**
 * WhoAmI answers 200 for any signed-in user, including personas that the app
 * itself must reject. Only the status is read, never the identity in the body.
 */
async function isAuthenticated(page, origin) {
  if (new URL(page.url()).origin !== origin) return false;
  const status = await page
    .evaluate(async () => (await fetch("/api/data/v9.2/WhoAmI")).status)
    .catch(() => 0); // Sign-in redirects destroy the page context; poll again.
  return status === 200;
}

async function waitForLogin(page, origin) {
  const deadline = Date.now() + LOGIN_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (page.isClosed()) throw new Error("The browser window was closed before sign-in completed");
    if (await isAuthenticated(page, origin)) return;
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
  throw new Error("Timed out waiting for interactive sign-in");
}

async function main() {
  const { persona, authDir } = parseArgs(process.argv.slice(2));
  const targetDir = resolveOutsideGit(authDir);
  const appUrl = readAppUrl();

  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch({ headless: false });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    console.log(`Sign in as ${persona} in the browser window (10 minute limit).`);
    await page.goto(appUrl.href, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await waitForLogin(page, appUrl.origin);

    fs.mkdirSync(targetDir, { recursive: true, mode: 0o700 });
    const statePath = path.join(targetDir, `${persona}.json`);
    await context.storageState({ path: statePath });
    fs.chmodSync(statePath, 0o600);
    console.log(`Saved ephemeral session for ${persona}. Delete the auth directory after the run.`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(`FAIL: ${sanitizeText(error.message)}`);
  process.exitCode = 1;
});
