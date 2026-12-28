import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const FORBIDDEN_WEBAPI_FIELDS = Object.freeze([
  "al_requeststatus",
  "al_submittedon",
  "al_sourcechannel"
]);

export const ALLOWED_WEBAPI_FIELDS = Object.freeze([
  "al_requestid",
  "al_requestnumber",
  "al_name",
  "al_description",
  "al_requesttypeid",
  "_al_requesttypeid_value",
  "al_applicantcontactid",
  "al_laststatuschangedon"
]);

export const UNAVAILABLE_TEXT = "Request not available";
export const SCENARIO_IDS = Object.freeze(
  Array.from({ length: 9 }, (_, index) => `TC-${String(index + 1).padStart(2, "0")}`)
);

const serviceHosts = ["dynamics", "powerapps", "powerpages"]
  .map((label) => `${label}\\.com`)
  .join("|");
const hostPattern = new RegExp(
  `(?:[a-z0-9-]+\\.)*(?:${serviceHosts})(?::\\d+)?(?:[/#?][^\\s"'<>]*)?`,
  "gi"
);
const urlPattern = /\b(?:https?|ftp):\/\/[^\s"'<>]+/gi;
const guidPattern = /\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/gi;
const hexIdPattern = /\b[0-9a-f]{32}\b/gi;
const emailPattern =
  /\b[a-z0-9._%+-]+(?:#ext#)?(?:@|%40)(?!odata\.)[a-z0-9.-]+\.[a-z]{2,}\b/gi;
const windowsPathPattern = /\b[a-z]:[\\/](?:[^\s"'<>|]+[\\/])*[^\s"'<>|]*/gi;
const backslash = String.fromCharCode(92);
const escapedBackslash = backslash.repeat(2);
const uncPathPattern = new RegExp(
  `${escapedBackslash}${escapedBackslash}[^${escapedBackslash}\\s]+${escapedBackslash}[^\\s"'<>|]*`,
  "g"
);
const unixRoots = [
  "bin", "dev", "etc", "home", "lib", "media", "mnt", "opt", "private",
  "proc", "root", "run", "sbin", "srv", "System", "tmp", "usr", "Users",
  "var", "workspace", "workspaces"
];
const unixPathPattern = new RegExp(
  `(?<![\\w:])/(?:${unixRoots.join("|")})/[^\\s"'<>|]*`,
  "gi"
);
const attachmentKeyPattern = /(?:attachment|binary|base64|contentbytes|filecontent)/i;
const forbiddenFieldPattern = new RegExp(FORBIDDEN_WEBAPI_FIELDS.join("|"), "i");
const stackTracePattern = /\b(?:at\s+\S+\s+\(|(?:TypeError|ReferenceError|SyntaxError):\s)/;

export function sanitizeText(value) {
  if (typeof value !== "string") return value;
  return value
    .replace(urlPattern, "[REDACTED_URL]")
    .replace(hostPattern, "[REDACTED_HOST]")
    .replace(emailPattern, "[REDACTED_EMAIL]")
    .replace(guidPattern, "[REDACTED_ID]")
    .replace(hexIdPattern, "[REDACTED_ID]")
    .replace(windowsPathPattern, "[REDACTED_PATH]")
    .replace(uncPathPattern, "[REDACTED_PATH]")
    .replace(unixPathPattern, "[REDACTED_PATH]");
}

export function sanitizeObject(value, key = "") {
  if (attachmentKeyPattern.test(key)) return "[REDACTED_ATTACHMENT]";
  if (typeof value === "string") return sanitizeText(value);
  if (Array.isArray(value)) return value.map((item) => sanitizeObject(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        sanitizeObject(childValue, childKey)
      ])
    );
  }
  return value;
}

export function findLeaks(value) {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  const findings = [];
  const detectors = [
    ["url", urlPattern],
    ["service host", hostPattern],
    ["email", emailPattern],
    ["guid", guidPattern],
    ["32-hex identifier", hexIdPattern],
    ["windows path", windowsPathPattern],
    ["UNC path", uncPathPattern],
    ["unix path", unixPathPattern]
  ];
  for (const [label, detector] of detectors) {
    detector.lastIndex = 0;
    if (detector.test(text)) findings.push(label);
  }
  return findings;
}

export function validateDraftPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return false;
  const allowed = new Set([
    ...ALLOWED_WEBAPI_FIELDS,
    ...ALLOWED_WEBAPI_FIELDS.map((field) => `${field}@odata.bind`)
  ]);
  return Object.keys(payload).every(
    (field) => !FORBIDDEN_WEBAPI_FIELDS.includes(field) && allowed.has(field)
  );
}

export function isDeniedStatus(status) {
  return [401, 403, 404].includes(status);
}

// The portal answers protected routes with HTTP 200 and renders a sign-in button, so the
// status and URL alone are not enough. A 404 is a broken route here, not a denial.
export async function isAnonymousDenial(response, page) {
  if ([401, 403].includes(response?.status())) return true;
  const currentPath = new URL(page.url()).pathname;
  if (/(?:login|signin|sign-in|accessdenied)/i.test(currentPath)) return true;
  const passwordInputs = await page.locator('input[type="password"]').count();
  const signInButtons = await page.getByRole("button", { name: "Sign in", exact: true }).count();
  return passwordInputs > 0 || signInButtons > 0;
}

export function hasForbiddenLeak(value) {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return forbiddenFieldPattern.test(text) || stackTracePattern.test(text);
}

function sanitizeReportFile() {
  const inputPath = path.resolve(
    process.env.CASEFLOW_PORTAL_RAW_REPORT ?? path.join("test-results", "raw-results.json")
  );
  const outputPath = path.resolve(
    process.env.CASEFLOW_PORTAL_SANITIZED_REPORT ??
      path.join(path.dirname(inputPath), "sanitized-results.json")
  );
  if (inputPath === outputPath) throw new Error("Raw and sanitized report paths must differ.");

  const report = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  const sanitized = sanitizeObject(report);
  const leaks = findLeaks(sanitized);
  if (leaks.length) throw new Error("Sanitized report still contains sensitive values.");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(sanitized, null, 2)}\n`, { mode: 0o600 });
  fs.chmodSync(outputPath, 0o600);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    sanitizeReportFile();
    process.stdout.write("Sanitized report written.\n");
  } catch {
    process.stderr.write("Report sanitization failed closed; no sanitized report was produced.\n");
    process.exitCode = 1;
  }
}
