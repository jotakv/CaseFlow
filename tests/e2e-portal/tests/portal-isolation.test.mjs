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
  findLeaks,
  hasForbiddenLeak,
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
  assert.deepEqual(FORBIDDEN_WEBAPI_FIELDS, ["al_requeststatus", "al_submittedon"]);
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
  assert.equal(hasForbiddenLeak("internal al_submittedon"), true);
});

test("source files contain no sensitive literals and the test tree has no Markdown", () => {
  const sourceFiles = [
    "package.json",
    "playwright.config.mjs",
    "auth-bootstrap.mjs",
    "portal-isolation.spec.mjs",
    path.join("tests", "portal-isolation.test.mjs")
  ];
  for (const relativePath of sourceFiles) {
    const text = fs.readFileSync(path.join(root, relativePath), "utf8");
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
