// Redacts environment URLs, GUIDs, emails/UPNs and local paths from Playwright
// reports. Fails closed: nothing is written if a sensitive pattern survives.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Order matters: URLs first, because they can embed GUIDs, emails and paths.
const REDACTIONS = [
  // Any scheme://..., including Dataverse and Power Apps hosts.
  [/[a-z][a-z0-9+.-]{0,20}:\/\/[^\s"'`<>\\]+/gi, "<url>"],
  // The same hosts without a scheme (certificate, DNS and proxy errors).
  [/(?:[a-z0-9_-]+\.)*(?:dynamics|powerapps)\.com(?::\d+)?(?:\/[^\s"'`<>\\]*)?/gi, "<url>"],
  [/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "<guid>"],
  [/(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])/gi, "<guid>"],
  // "#" covers guest UPNs (#EXT#); "%40" covers URL-encoded addresses.
  [/(?<![\p{L}\p{N}._%+#-])[\p{L}\p{N}._%+#-]+(?:@|%40)[\p{L}\p{N}.-]+\.\p{L}{2,}/giu, "<email>"],
  // Intermediate segments may contain spaces (user profile folders).
  [/[a-z]:[\\/]+(?:[^\\/:*?"<>|\r\n]+[\\/]+)*[^\\/:*?"<>|\r\n\s]*/gi, "<path>"],
  [/\/(?:home|Users|tmp|var)\/(?:[^/:*?"<>|\r\n]+\/+)*[^/:*?"<>|\r\n\s]*/g, "<path>"],
];

// Written separately, and more broadly, so that a redaction gap is detected.
const LEAKS = {
  url: /https?:\/\/[^\s<]|(?:dynamics|powerapps)\.com/i,
  guid: /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i,
  email: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
  path: /[A-Za-z]:[\\/]|\/(?:home|Users|tmp|var)\//,
};

export function sanitizeText(text) {
  return REDACTIONS.reduce((out, [pattern, label]) => out.replace(pattern, label), String(text));
}

export function sanitizeObject(value) {
  if (typeof value === "string") return sanitizeText(value);
  if (Array.isArray(value)) return value.map(sanitizeObject);
  if (value === null || typeof value !== "object") return value;

  const entries = new Map();
  for (const [key, child] of Object.entries(value)) {
    // Playwright embeds attachment bodies and binary output as base64, which
    // text patterns cannot inspect.
    const opaque =
      typeof child === "string" && (key === "buffer" || (key === "body" && "contentType" in value));
    const base = sanitizeText(key);
    let name = base;
    for (let n = 2; entries.has(name); n += 1) name = `${base}#${n}`;
    entries.set(name, opaque ? "<redacted>" : sanitizeObject(child));
  }
  return Object.fromEntries(entries);
}

/** Returns the sorted names of sensitive pattern kinds present in value. */
export function findLeaks(value) {
  const found = new Set();
  const visit = (item) => {
    if (typeof item === "string") {
      for (const [kind, pattern] of Object.entries(LEAKS)) if (pattern.test(item)) found.add(kind);
    } else if (Array.isArray(item)) {
      item.forEach(visit);
    } else if (item !== null && typeof item === "object") {
      for (const [key, child] of Object.entries(item)) {
        visit(key);
        visit(child);
      }
    }
  };
  visit(value);
  return [...found].sort();
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const name = { "--in": "in", "--out": "out" }[argv[i]];
    if (!name || !argv[i + 1]) return null;
    args[name] = argv[i + 1];
  }
  return args.in && args.out ? args : null;
}

function main(argv) {
  const args = parseArgs(argv);
  if (!args) {
    console.error("Usage: node sanitize-report.mjs --in <file> --out <file>");
    return 1;
  }
  try {
    const raw = fs.readFileSync(args.in, "utf8").replace(/^\uFEFF/, "");
    const isJson = path.extname(args.in).toLowerCase() === ".json";
    const clean = isJson ? sanitizeObject(JSON.parse(raw)) : sanitizeText(raw);

    const leaks = findLeaks(clean);
    if (leaks.length > 0) {
      console.error(`FAIL: sensitive patterns remain (${leaks.join(", ")}); output not written.`);
      return 1;
    }
    fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
    fs.writeFileSync(args.out, isJson ? `${JSON.stringify(clean, null, 2)}\n` : clean, "utf8");
  } catch (error) {
    // Messages may quote paths or report content; print only the error kind.
    console.error(`FAIL: ${error.code || error.name}; output not written.`);
    return 1;
  }
  console.log("OK: sanitized report written; 0 sensitive patterns remain.");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
