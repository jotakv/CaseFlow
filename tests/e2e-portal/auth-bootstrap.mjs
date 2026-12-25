import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import readline from "node:readline/promises";

const personas = new Set(["CITIZEN_A", "CITIZEN_B"]);

function parseArgs(args) {
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    if (key !== "--persona" && key !== "--auth-dir") {
      throw new Error("Unsupported or incomplete option.");
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error("Both --persona and --auth-dir require values.");
    }
    options[key.slice(2)] = value;
    index += 1;
  }
  if (!personas.has(options.persona) || !options["auth-dir"]) {
    throw new Error("Specify --persona CITIZEN_A|CITIZEN_B and --auth-dir.");
  }
  return options;
}

async function realPathFor(target) {
  let current = path.resolve(target);
  const missing = [];
  while (true) {
    try {
      const real = await fs.realpath(current);
      return path.join(real, ...missing.reverse());
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      const parent = path.dirname(current);
      if (parent === current) throw error;
      missing.push(path.basename(current));
      current = parent;
    }
  }
}

async function assertOutsideGitRepository(target) {
  const resolved = await realPathFor(target);
  let current = resolved;
  while (true) {
    try {
      await fs.lstat(path.join(current, ".git"));
      throw new Error("The auth directory must be outside every Git repository.");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    const parent = path.dirname(current);
    if (parent === current) return resolved;
    current = parent;
  }
}

async function main() {
  const { persona, "auth-dir": authDirArg } = parseArgs(process.argv.slice(2));
  const urlValue = process.env.CASEFLOW_PORTAL_URL;
  if (!urlValue) throw new Error("CASEFLOW_PORTAL_URL is required.");
  const portalUrl = new URL(urlValue);
  if (portalUrl.protocol !== "https:" || portalUrl.username || portalUrl.password) {
    throw new Error("CASEFLOW_PORTAL_URL must be an HTTPS URL without embedded credentials.");
  }

  let authDir = await assertOutsideGitRepository(authDirArg);
  await fs.mkdir(authDir, { recursive: true, mode: 0o700 });
  authDir = await assertOutsideGitRepository(authDir);
  const statePath = path.join(authDir, `${persona}.json`);
  const browser = await chromium.launch({ headless: false });

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(portalUrl.href);
    const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
    await prompt.question("Complete sign-in in the browser, then press Enter. ");
    prompt.close();
    await context.storageState({ path: statePath });
    await fs.chmod(statePath, 0o600);
    await context.close();
    process.stdout.write(`Saved ${persona} browser state.\n`);
  } finally {
    await browser.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch(() => {
    process.stderr.write("Authentication bootstrap failed; check the supplied options and browser session.\n");
    process.exitCode = 1;
  });
}
