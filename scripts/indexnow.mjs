#!/usr/bin/env node
/**
 * Tell IndexNow about URLs that changed.
 *
 * The key file is public on purpose: it proves this host owns the ping.
 * GitHub Actions runs this after a successful Production deployment.
 * The first run submits the core pages and the essays (at most 130), not
 * the whole sitemap. Later runs submit only URLs whose loc or lastmod
 * changed since the cached copy.
 *
 *   node scripts/indexnow.mjs --dry-run
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const HOST = "www.livewellbyjamesbell.co";
export const KEY = "940938c3493b38188c1322c987e9a6a4";
export const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const CACHE = path.join(ROOT, ".indexnow-cache.json");

export function parseSitemap(xml) {
  const out = new Map();
  for (const block of String(xml).matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = (block[1].match(/<loc>([^<]+)<\/loc>/) || [])[1];
    const last = (block[1].match(/<lastmod>([^<]*)<\/lastmod>/) || [])[1] || "";
    if (loc) out.set(loc, last);
  }
  return out;
}

/** URLs that are new or whose lastmod changed. Order follows the new sitemap. */
export function changedLocs(previous, next) {
  const out = [];
  for (const [loc, last] of next) {
    if (!previous.has(loc) || previous.get(loc) !== last) out.push(loc);
  }
  return out;
}

/** First ping: the front page, the essays, and the core hubs. At most 130. */
export function coreUrls(locs) {
  const keep = [];
  for (const loc of locs) {
    let pathname = loc;
    try { pathname = new URL(loc).pathname; } catch { /* already a path */ }
    const core = pathname === "/" || pathname === "/about" || pathname === "/books" || pathname === "/subscribe" || pathname === "/speaking" || pathname === "/connect" || pathname.startsWith("/writing/") || pathname.startsWith("/books/");
    if (core) keep.push(loc);
    if (keep.length >= 130) break;
  }
  return keep;
}

export function payload(urlList) {
  return {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urlList.slice(0, 10000),
  };
}

async function main() {
  const dry = process.argv.includes("--dry-run");
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  if (!res.ok) {
    console.error(`[indexnow] sitemap ${res.status}`);
    process.exit(1);
  }
  const next = parseSitemap(await res.text());
  const previous = fs.existsSync(CACHE) ? new Map(Object.entries(JSON.parse(fs.readFileSync(CACHE, "utf8")))) : null;
  const list = previous ? changedLocs(previous, next) : coreUrls([...next.keys()]);
  console.log(`[indexnow] ${previous ? "changed" : "first run"} ${list.length} of ${next.size}`);
  if (!list.length) return;
  const body = payload(list);
  if (dry) {
    console.log(JSON.stringify({ ...body, urlList: body.urlList.slice(0, 5), truncated: true }));
    return;
  }
  const ping = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  console.log(`[indexnow] ${ping.status}`);
  if (ping.status !== 200 && ping.status !== 202) process.exit(1);
  fs.writeFileSync(CACHE, JSON.stringify(Object.fromEntries(next)));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(`[indexnow] ${err.message}`);
    process.exit(1);
  });
}
