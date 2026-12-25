import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { findLeaks, sanitizeObject, sanitizeText } from "../sanitize-report.mjs";

const HARNESS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Fixtures are assembled at runtime so that this file passes its own hygiene scan.
const HTTPS = ["https", "//"].join(":");
const DYNAMICS = ["dynamics", "com"].join(".");
const POWERAPPS = ["powerapps", "com"].join(".");
const ORG_URL = `${HTTPS}synthetic.crm4.${DYNAMICS}`;
const GUID = ["00000000", "1111", "2222", "3333", "444444444444"].join("-");
const EMAIL = ["syn.officer", "example.test"].join("@");
const WIN = ["C", "\\Users\\Syn User\\repo\\file.mjs"].join(":");
const WIN_FWD = ["d", "/work/repo/file.mjs"].join(":");
const posix = (root) => ["", root, "syn", "file.mjs"].join("/");

const runNode = (script, args, env = {}) =>
  spawnSync(process.execPath, [path.join(HARNESS, script), ...args], {
    encoding: "utf8",
    env: { ...process.env, ...env },
  });

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "caseflow-sanitize-"));
  try {
    fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("redacts URLs, with or without a scheme", () => {
  assert.equal(sanitizeText(`GET ${ORG_URL}/main.aspx?appid=${GUID}&etn=al_request failed`), "GET <url> failed");
  assert.equal(sanitizeText(`${HTTPS}make.${POWERAPPS}/home`), "<url>");
  assert.equal(sanitizeText(`${HTTPS}login.example.test/x`), "<url>");
  assert.equal(sanitizeText(`cannot resolve synthetic.crm.${DYNAMICS}:443 now`), "cannot resolve <url> now");
  assert.equal(sanitizeText(`"${ORG_URL}"`), '"<url>"');
});

test("redacts GUIDs", () => {
  assert.equal(sanitizeText(`al_requests(${GUID})`), "al_requests(<guid>)");
  assert.equal(sanitizeText(`id_${GUID.toUpperCase()}`), "id_<guid>");
  assert.equal(sanitizeText(GUID.replaceAll("-", "")), "<guid>");
});

test("redacts emails and UPNs, including guest and URL-encoded forms", () => {
  assert.equal(sanitizeText(`user ${EMAIL} signed in`), "user <email> signed in");
  assert.equal(sanitizeText(`syn_example.test#EXT#${EMAIL.slice(EMAIL.indexOf("@"))}`), "<email>");
  assert.equal(sanitizeText(EMAIL.replace("@", "%40")), "<email>");
});

test("redacts Windows and POSIX absolute paths", () => {
  assert.equal(sanitizeText(`at ${WIN}:10:5`), "at <path>:10:5");
  assert.equal(sanitizeText(WIN.replaceAll("\\", "\\\\")), "<path>");
  assert.equal(sanitizeText(WIN_FWD), "<path>");
  for (const root of ["home", "Users", "tmp", "var"]) {
    assert.equal(sanitizeText(`open ${posix(root)}:3`), "open <path>:3");
  }
});

test("keeps non-sensitive report text and is idempotent", () => {
  const text = "US-01.1/CA-02 SYN_OFFICER sg_request_assignments 403 /api/data/v9.2/al_requesttypes delta=0";
  assert.equal(sanitizeText(text), text);
  const once = sanitizeText(`${ORG_URL} ${GUID} ${EMAIL} ${WIN}`);
  assert.equal(sanitizeText(once), once);
});

test("sanitizes nested objects, keys and opaque base64 content", () => {
  const input = {
    config: { rootDir: WIN, workers: 1, forbidOnly: false, shard: null },
    suites: [{ errors: [{ message: `${EMAIL} got 500 from ${ORG_URL}` }] }],
    [GUID]: "first",
    [GUID.replaceAll("0", "a")]: "second",
    attachments: [{ name: "log", contentType: "text/plain", body: "c2VjcmV0" }],
    stdout: [{ buffer: "c2VjcmV0" }],
  };
  assert.deepEqual(sanitizeObject(input), {
    config: { rootDir: "<path>", workers: 1, forbidOnly: false, shard: null },
    suites: [{ errors: [{ message: "<email> got 500 from <url>" }] }],
    "<guid>": "first",
    "<guid>#2": "second",
    attachments: [{ name: "log", contentType: "text/plain", body: "<redacted>" }],
    stdout: [{ buffer: "<redacted>" }],
  });
  assert.deepEqual(findLeaks(sanitizeObject(input)), []);
});

test("leak detector reports every sensitive kind in values and keys", () => {
  assert.deepEqual(findLeaks({ a: [ORG_URL, EMAIL], [GUID]: { b: WIN } }), ["email", "guid", "path", "url"]);
  assert.deepEqual(findLeaks(posix("home")), ["path"]);
  assert.deepEqual(findLeaks("nothing sensitive"), []);
});

test("CLI round-trips a JSON report without printing sensitive data", () => {
  withTempDir((dir) => {
    const input = path.join(dir, "raw.json");
    const output = path.join(dir, "out", "clean.json");
    fs.writeFileSync(input, JSON.stringify({ url: ORG_URL, nested: [{ id: GUID, user: EMAIL, file: WIN }], ok: true }));

    const result = runNode("sanitize-report.mjs", ["--in", input, "--out", output]);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(fs.readFileSync(output, "utf8")), {
      url: "<url>",
      nested: [{ id: "<guid>", user: "<email>", file: "<path>" }],
      ok: true,
    });
    assert.deepEqual(findLeaks(result.stdout + result.stderr), []);
  });
});

test("CLI fails closed on bad arguments, missing input and invalid JSON", () => {
  withTempDir((dir) => {
    const input = path.join(dir, "broken.json");
    const output = path.join(dir, "clean.json");
    fs.writeFileSync(input, `{ "url": "${ORG_URL}"`);
    for (const args of [
      [],
      ["--in", input],
      ["--in", path.join(dir, "absent.json"), "--out", output],
      ["--in", input, "--out", output],
    ]) {
      const result = runNode("sanitize-report.mjs", args);
      assert.equal(result.status, 1);
      assert.deepEqual(findLeaks(result.stdout + result.stderr), []);
    }
    assert.equal(fs.existsSync(output), false);
  });
});

test("auth bootstrap rejects unknown personas and directories inside a Git repo", () => {
  withTempDir((dir) => {
    // No URL is set, so a regression here still cannot open a browser.
    const env = { CASEFLOW_MDA_URL: "" };
    const unknown = runNode("auth-bootstrap.mjs", ["--persona", "SOMEONE", "--auth-dir", dir], env);
    assert.equal(unknown.status, 1);
    assert.match(unknown.stderr, /--persona must be one of/);

    const repo = path.join(dir, "repo");
    fs.mkdirSync(path.join(repo, ".git"), { recursive: true });
    const target = path.join(repo, "nested", "auth");
    const inside = runNode("auth-bootstrap.mjs", ["--persona", "SYN_ADMIN", "--auth-dir", target], env);
    assert.equal(inside.status, 1);
    assert.match(inside.stderr, /must not be inside a Git repository/);
    assert.equal(fs.existsSync(target), false);

    const outside = runNode("auth-bootstrap.mjs", ["--persona", "SYN_ADMIN", "--auth-dir", path.join(dir, "auth")], env);
    assert.equal(outside.status, 1);
    assert.match(outside.stderr, /CASEFLOW_MDA_URL is not set/);
  });
});

test("harness sources contain no Markdown, secrets or environment data", () => {
  const generated = new Set(["node_modules", "test-results", "playwright-report", ".auth"]);
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      if (generated.has(entry.name)) return [];
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });
  const files = walk(HARNESS);
  assert.deepEqual(files.filter((file) => /\.md$/i.test(file)), []);

  const forbidden = {
    "environment URL": /[a-z0-9-]+\.(?:dynamics|powerapps)\.com/i,
    email: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
    GUID: /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i,
    "hardcoded secret": /(?:password|passwd|pwd|secret|token|api_?key)["']?\s*[:=]\s*["'`][^"'`]+["'`]/i,
    token: /\beyJ[A-Za-z0-9_-]{10,}|\bBearer\s+[A-Za-z0-9._-]{16,}/,
    "machine path": /(?<![A-Za-z])[A-Za-z]:[\\/]+\w|\/(?:home|Users|tmp|var)\/\w/,
  };
  const sources = files.filter((file) => /\.(?:mjs|json)$/.test(file));
  assert.ok(sources.length >= 6, "expected all harness sources to be scanned");
  for (const file of sources) {
    const content = fs.readFileSync(file, "utf8");
    for (const [kind, pattern] of Object.entries(forbidden)) {
      assert.equal(pattern.test(content), false, `${kind} found in ${path.basename(file)}`);
    }
  }
});

test("spec covers the 10 contract subgrids", () => {
  const spec = fs.readFileSync(path.join(HARNESS, "mda-multirole.spec.mjs"), "utf8");
  const expected = [
    "sg_request_assignments",
    "sg_request_workitems",
    "sg_request_inforequests",
    "sg_request_resolutions",
    "sg_request_statushistory",
    "sg_request_communications",
    "sg_workitem_assignments",
    "sg_workitem_reports",
    "sg_workreport_reviews",
    "sg_inforequest_responses",
  ];
  assert.deepEqual([...new Set(spec.match(/\bsg_[a-z]+_[a-z]+\b/g))].sort(), expected.sort());
});
