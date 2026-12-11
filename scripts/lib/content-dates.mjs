/**
 * A lastmod that changes when the page's source changes, and not otherwise.
 *
 * The ledger is content/lastmod-ledger.json. Each path keeps the hash of the
 * source that rendered it and the date that hash last changed. A rebuild that
 * changes no source writes the same dates. A build date stamped on every URL
 * is not used.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const LEDGER_PATH = path.join(ROOT, "content/lastmod-ledger.json");

const gitDateCache = new Map();

function sha1(text) {
  return crypto.createHash("sha1").update(text).digest("hex");
}

function readJson(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) return null;
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function gitDate(rel) {
  if (gitDateCache.has(rel)) return gitDateCache.get(rel);
  let date = "";
  try {
    date = execFileSync("git", ["log", "-1", "--format=%cI", "--", rel], { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    date = "";
  }
  const day = date ? date.slice(0, 10) : new Date().toISOString().slice(0, 10);
  gitDateCache.set(rel, day);
  return day;
}

let wisdomById = null;
function wisdomEntry(id) {
  if (!wisdomById) {
    const topics = readJson("client/public/wisdom/topics.json")?.topics ?? [];
    wisdomById = new Map(topics.map((t) => [String(t.id), t]));
  }
  return wisdomById.get(id) ?? null;
}

let essaysBySlug = null;
function essayEntry(slug) {
  if (!essaysBySlug) {
    essaysBySlug = new Map();
    const dir = path.join(ROOT, "client/public/essays");
    if (fs.existsSync(dir)) {
      for (const name of fs.readdirSync(dir)) {
        if (!name.endsWith(".json")) continue;
        essaysBySlug.set(name.slice(0, -5), { file: `client/public/essays/${name}` });
      }
    }
    const lib = readJson("content/static-library.generated.json");
    if (Array.isArray(lib)) {
      for (const row of lib) {
        if (!row?.slug || essaysBySlug.has(row.slug)) continue;
        essaysBySlug.set(row.slug, { file: "content/static-library.generated.json", body: row });
      }
    }
  }
  return essaysBySlug.get(slug) ?? null;
}

/** Bytes that represent this page, and the file whose commit dates a change. */
export function sourceOf(pathname) {
  const clean = pathname.split("?")[0].replace(/\/+$/, "") || "/";
  const essay = clean.match(/^\/writing\/([^/]+)$/);
  if (essay) {
    const hit = essayEntry(essay[1]);
    if (hit?.body) return { file: hit.file, bytes: JSON.stringify(hit.body) };
    if (hit?.file) return { file: hit.file, bytes: fs.readFileSync(path.join(ROOT, hit.file)) };
  }
  const topic = clean.match(/^\/wisdom\/([^/]+)$/);
  if (topic) {
    const row = wisdomEntry(topic[1]);
    if (row) return { file: "client/public/wisdom/topics.json", bytes: JSON.stringify(row) };
  }
  const howto = clean.match(/^\/how-tos\/([^/]+)$/);
  if (howto) {
    const full = path.join(ROOT, "client/public/howtos", `${howto[1]}.json`);
    if (fs.existsSync(full)) return { file: `client/public/howtos/${howto[1]}.json`, bytes: fs.readFileSync(full) };
  }
  return { file: "client/src/App.tsx", bytes: clean };
}

export function loadLedger() {
  if (!fs.existsSync(LEDGER_PATH)) return {};
  return JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"));
}

/**
 * Dates for these paths. Writes the ledger. `overrides` replaces the bytes
 * of a path for a test (a wisdom edit that has not been saved).
 */
export function applyDates(paths, ledger = {}, overrides = new Map()) {
  const next = {};
  const dates = new Map();
  for (const raw of paths) {
    const pathname = raw.split("?")[0].replace(/\/+$/, "") || "/";
    const source = sourceOf(pathname);
    const bytes = overrides.has(pathname) ? overrides.get(pathname) : source.bytes;
    const hash = sha1(typeof bytes === "string" ? bytes : bytes.toString("utf8"));
    const prev = ledger[pathname];
    // A new path takes the file's last commit. A changed hash takes today,
    // because the edit is often still in the working tree when the ledger
    // is written. An unchanged hash keeps its date, so a rebuild matches.
    const lastmod = !prev ? gitDate(source.file) : prev.hash === hash ? prev.lastmod : new Date().toISOString().slice(0, 10);
    next[pathname] = { hash, lastmod };
    dates.set(pathname, lastmod);
  }
  return { dates, ledger: next };
}

export function assignDates(paths, { overrides = new Map(), write = true } = {}) {
  const { dates, ledger } = applyDates(paths, loadLedger(), overrides);
  if (write) {
    const ordered = Object.fromEntries(Object.keys(ledger).sort().map((k) => [k, ledger[k]]));
    fs.mkdirSync(path.dirname(LEDGER_PATH), { recursive: true });
    fs.writeFileSync(LEDGER_PATH, `${JSON.stringify(ordered)}\n`);
  }
  return dates;
}
