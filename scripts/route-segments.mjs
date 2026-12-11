#!/usr/bin/env node
/**
 * The first path segments the app is allowed to answer.
 *
 * vercel.json used to send every extension-less path to index.html, so an
 * unknown URL came back 200. Two rewrites now name every first segment
 * declared by a <Route path> in client/src/App.tsx. Anything else falls
 * through to 404.html.
 *
 * A new top-level path (the first segment, such as /notes) is a real 404
 * on refresh until this list is regenerated:
 *
 *   node scripts/route-segments.mjs --write
 *   node scripts/route-segments.mjs --check
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = path.join(ROOT, "client/src/App.tsx");
const VERCEL = path.join(ROOT, "vercel.json");

/** First segments of <Route path="...">, skipping "/" . Sorted. */
export function firstSegments(source = fs.readFileSync(APP, "utf8")) {
  const segs = new Set();
  for (const match of source.matchAll(/<Route\s+path="([^"]+)"/g)) {
    const route = match[1];
    if (route === "/") continue;
    const seg = route.split("/").filter(Boolean)[0];
    if (!seg || seg.startsWith(":")) continue;
    if (!/^[A-Za-z0-9-]+$/.test(seg)) {
      throw new Error(`Route "/${seg}" is not a plain segment; route-segments.mjs cannot put it in a rewrite`);
    }
    segs.add(seg);
  }
  return [...segs].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/** The two SPA fallbacks: the segment itself, then anything deeper with no dot. */
export function spaSources(segments = firstSegments()) {
  const alt = segments.join("|");
  return [`/(${alt})`, `/(${alt})/((?!.*\\.).*)`];
}

/** Rewrite sources whose destination is the app shell. */
export function readSpaSources(vercelText = fs.readFileSync(VERCEL, "utf8")) {
  const json = JSON.parse(vercelText);
  return (json.rewrites ?? []).filter((rule) => rule.destination === "/index.html").map((rule) => rule.source);
}

function segmentsOf(source) {
  const match = source.match(/^\/\(([^)]+)\)/);
  return match ? match[1].split("|") : null;
}

export function spaDrift(vercelText) {
  const want = firstSegments();
  const sources = readSpaSources(vercelText);
  const problems = [];
  if (sources.length !== 2) {
    problems.push(`expected 2 rewrites to /index.html, found ${sources.length}`);
  }
  sources.forEach((source, i) => {
    const got = segmentsOf(source);
    if (!got) {
      problems.push(`could not read segments from rewrite ${i + 1}`);
      return;
    }
    const missing = want.filter((seg) => !got.includes(seg));
    const extra = got.filter((seg) => !want.includes(seg));
    if (missing.length) problems.push(`missing from vercel.json: ${missing.join(", ")}`);
    if (extra.length) problems.push(`in vercel.json but not in App.tsx: ${extra.join(", ")}`);
    if (got.join("|") !== want.join("|")) problems.push("segment order is not the sorted App.tsx list");
  });
  if (sources[1] && !sources[1].includes("(?!.*\\.)")) {
    problems.push("the deeper rewrite must leave paths that contain a dot alone");
  }
  return problems;
}

function formatRewrites(rewrites) {
  const body = rewrites
    .map(
      (rule) =>
        `    {\n      "source": ${JSON.stringify(rule.source)},\n      "destination": ${JSON.stringify(rule.destination)}\n    }`,
    )
    .join(",\n");
  return `  "rewrites": [\n${body}\n  ]`;
}

function write() {
  const text = fs.readFileSync(VERCEL, "utf8");
  const json = JSON.parse(text);
  const keep = (json.rewrites ?? []).filter((rule) => rule.destination !== "/index.html");
  const sources = spaSources();
  const next = [...keep, ...sources.map((source) => ({ source, destination: "/index.html" }))];
  const start = text.indexOf('\n  "rewrites":');
  const end = text.lastIndexOf("\n}");
  if (start < 0 || end < start) {
    console.error("[route-segments] could not find the rewrites array");
    process.exit(1);
  }
  const updated = `${text.slice(0, start)}\n${formatRewrites(next)}${text.slice(end)}`;
  JSON.parse(updated);
  fs.writeFileSync(VERCEL, updated);
  const problems = spaDrift(updated);
  if (problems.length) {
    console.error("[route-segments] --write left the file inconsistent:");
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  console.log(`[route-segments] wrote ${sources[0].split("|").length} segments into vercel.json`);
}

function check() {
  const problems = spaDrift(fs.readFileSync(VERCEL, "utf8"));
  if (problems.length) {
    for (const problem of problems) console.error(`[route-segments] ${problem}`);
    console.error("[route-segments] run: node scripts/route-segments.mjs --write");
    process.exit(1);
  }
  console.log(`[route-segments] ${firstSegments().length} first segments match vercel.json`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  if (process.argv.includes("--write")) write();
  else if (process.argv.includes("--check")) check();
  else {
    console.log(firstSegments().join("\n"));
  }
}
