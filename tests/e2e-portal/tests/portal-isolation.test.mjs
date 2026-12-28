import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import {
  ALLOWED_WEBAPI_FIELDS,
  FORBIDDEN_WEBAPI_FIELDS,
  SCENARIO_IDS,
  UNAVAILABLE_TEXT,
  findLeaks,
  hasForbiddenLeak,
  isAnonymousDenial,
  isDeniedStatus,
  sanitizeObject,
  sanitizeText,
  validateDraftPayload
} from "../sanitize-report.mjs";

const root = path.resolve(import.meta.dirname, "..");
const specPath = path.join(root, "portal-isolation.spec.mjs");

test("sanitizes URLs, service hosts, identifiers, emails, and absolute paths", () => {
  const id = "12345678" + "-abcd-efab-cdef-123456789abc";
  const email = `someone${"@"}example.invalid`;
  const host = `portal.${["powerpages", "com"].join(".")}`;
  const url = `https${"://"}${host}/private`;
  const windowsPath = `Q:${path.sep}private${path.sep}file.json`;
  const slash = String.fromCharCode(47);
  const unixPath = `${slash}Users${slash}person${slash}private.json`;
  const backslash = String.fromCharCode(92);
  const uncPath = `${backslash}${backslash}server${backslash}share${backslash}private.json`;
  const result = sanitizeText(`${id} ${email} ${url} ${windowsPath} ${unixPath} ${uncPath}`);
  assert.doesNotMatch(result, new RegExp(id));
  assert.doesNotMatch(result, /someone.*example\.invalid/i);
  assert.doesNotMatch(result, /powerpages\.com/i);
  assert.doesNotMatch(result, /Q:[\\/]/i);
  assert.doesNotMatch(result, /\/Users\/person/i);
  assert.doesNotMatch(result, /server.*share/i);
  assert.deepEqual(findLeaks(result), []);
});

test("redacts extended emails, encoded email separators, bare hosts, and opaque attachment fields", () => {
  const encoded = `identity${"%40"}tenant.invalid`;
  const extended = `identity_domain#EXT#${"@"}tenant.invalid`;
  const host = `portal.${["dynamics", "com"].join(".")}`;
  const sanitized = sanitizeObject({
    note: `${encoded} ${extended} ${host}`,
    attachmentData: "opaque bytes"
  });
  assert.match(sanitized.note, /\[REDACTED_EMAIL\]/);
  assert.match(sanitized.note, /\[REDACTED_HOST\]/);
  assert.equal(sanitized.attachmentData, "[REDACTED_ATTACHMENT]");
  assert.deepEqual(findLeaks(sanitized), []);
});

test("sanitize CLI writes a protected sanitized report and fails closed on malformed input", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "caseflow-sanitize-"));
  const input = path.join(tempDir, "raw.json");
  const output = path.join(tempDir, "clean.json");
  const cliPath = path.join(root, "sanitize-report.mjs");
  try {
    fs.writeFileSync(input, JSON.stringify({ message: `email ${"x"}${"@"}example.invalid` }));
    const good = spawnSync(process.execPath, [cliPath], {
      cwd: tempDir,
      env: {
        ...process.env,
        CASEFLOW_PORTAL_RAW_REPORT: input,
        CASEFLOW_PORTAL_SANITIZED_REPORT: output
      },
      encoding: "utf8"
    });
    assert.equal(good.status, 0, good.stderr);
    const sanitized = JSON.parse(fs.readFileSync(output, "utf8"));
    assert.deepEqual(findLeaks(sanitized), []);
    if (process.platform !== "win32") {
      assert.equal(fs.statSync(output).mode & 0o777, 0o600);
    }

    fs.writeFileSync(input, "{malformed");
    const bad = spawnSync(process.execPath, [cliPath], {
      cwd: tempDir,
      env: {
        ...process.env,
        CASEFLOW_PORTAL_RAW_REPORT: input,
        CASEFLOW_PORTAL_SANITIZED_REPORT: output
      },
      encoding: "utf8"
    });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /failed closed/i);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test("contains the required scenario identifiers and policy helpers", () => {
  const source = fs.readFileSync(specPath, "utf8");
  for (const scenarioId of SCENARIO_IDS) {
    assert.match(source, new RegExp(scenarioId));
  }
  assert.deepEqual(FORBIDDEN_WEBAPI_FIELDS, [
    "al_requeststatus",
    "al_submittedon",
    "al_sourcechannel"
  ]);
  assert.deepEqual(ALLOWED_WEBAPI_FIELDS, [
    "al_requestid",
    "al_requestnumber",
    "al_name",
    "al_description",
    "al_requesttypeid",
    "_al_requesttypeid_value",
    "al_applicantcontactid",
    "al_laststatuschangedon"
  ]);
  assert.equal(validateDraftPayload({
    al_name: "valid draft",
    "al_requesttypeid@odata.bind": "/al_requesttypes(id)"
  }), true);
  for (const field of FORBIDDEN_WEBAPI_FIELDS) {
    assert.equal(validateDraftPayload({ al_name: "invalid", [field]: "forged" }), false);
  }
  assert.equal(isDeniedStatus(401), true);
  assert.equal(isDeniedStatus(403), true);
  assert.equal(isDeniedStatus(404), true);
  assert.equal(isDeniedStatus(200), false);
  for (const field of FORBIDDEN_WEBAPI_FIELDS) {
    assert.equal(hasForbiddenLeak(`internal ${field}`), true);
  }
  assert.equal(UNAVAILABLE_TEXT, "Request not available");
});

function fakePage({ route = "/mis-solicitudes", passwordInputs = 0, signInButtons = 0 } = {}) {
  // Counts resolve on a later tick, so a missing await would be visible.
  const locator = (value) => ({
    count: () => new Promise((resolve) => setImmediate(resolve, value))
  });
  return {
    url: () => new URL(route, `https${"://"}portal.invalid`).href,
    locator: (selector) => locator(selector === 'input[type="password"]' ? passwordInputs : 0),
    getByRole: (role, { name } = {}) =>
      locator(role === "button" && name === "Sign in" ? signInButtons : 0)
  };
}

const httpStatus = (status) => ({ status: () => status });

test("isAnonymousDenial resolves to false on a normal authenticated page", async () => {
  const result = isAnonymousDenial(httpStatus(200), fakePage());
  assert.equal(isAnonymousDenial.constructor.name, "AsyncFunction");
  assert.ok(result instanceof Promise);
  assert.equal(await result, false);
  assert.equal(await isAnonymousDenial(httpStatus(200), fakePage({ route: "/nueva-solicitud" })), false);
  assert.equal(await isAnonymousDenial(null, fakePage()), false);
  assert.equal(await isAnonymousDenial(httpStatus(404), fakePage()), false);
});

test("isAnonymousDenial resolves to true for each genuine denial condition", async () => {
  assert.equal(await isAnonymousDenial(httpStatus(401), fakePage()), true);
  assert.equal(await isAnonymousDenial(httpStatus(403), fakePage()), true);
  assert.equal(await isAnonymousDenial(httpStatus(200), fakePage({ route: "/Account/Login" })), true);
  assert.equal(await isAnonymousDenial(httpStatus(200), fakePage({ passwordInputs: 1 })), true);
  assert.equal(await isAnonymousDenial(httpStatus(200), fakePage({ signInButtons: 1 })), true);
});

test("the live spec awaits the shared isAnonymousDenial at every call site", () => {
  const source = fs.readFileSync(specPath, "utf8");
  const calls = source.match(/isAnonymousDenial\(/g) ?? [];
  const awaitedCalls = source.match(/await isAnonymousDenial\(/g) ?? [];
  assert.ok(calls.length > 0);
  assert.equal(awaitedCalls.length, calls.length);
  assert.doesNotMatch(source, /function isAnonymousDenial/);
});

test("source files contain no sensitive literals and the test tree has no Markdown", () => {
  const sourceFiles = [
    "package.json",
    "playwright.config.mjs",
    "auth-bootstrap.mjs",
    "sanitize-report.mjs",
    "portal-isolation.spec.mjs",
    path.join("tests", "portal-isolation.test.mjs")
  ];
  for (const relativePath of sourceFiles) {
    let text = fs.readFileSync(path.join(root, relativePath), "utf8");
    // The sanitizer's escaped regex strings look like UNC paths until they are unescaped.
    if (relativePath === "sanitize-report.mjs") text = text.replace(/\\\\/g, "\\");
    assert.deepEqual(findLeaks(text), [], `${relativePath} contains a sensitive literal`);
  }
  const markdownFiles = [];
  function collect(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) collect(entryPath);
      else if (entry.name.toLowerCase().endsWith(".md")) markdownFiles.push(entryPath);
    }
  }
  collect(root);
  assert.deepEqual(markdownFiles, []);
});
