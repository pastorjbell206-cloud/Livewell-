#!/usr/bin/env node
/**
 * Unknown URLs are 404. Real pages are 200.
 *
 *   node scripts/verify-status.mjs --local
 *   node scripts/verify-status.mjs --local --sitemap
 *   node scripts/verify-status.mjs https://<preview>.vercel.app --sitemap
 *
 * --local starts scripts/serve-like-vercel.mjs against dist/public
 * (run `pnpm run build && pnpm run prerender` first; --sitemap also wants
 * `pnpm run sitemap` so dist/public/sitemap.xml exists).
 *
 * Redirects are not followed. A 308 is not a 200.
 * /rss.xml is checked only against a remote base: the local emulator has
 * no API function, and the feed rewrite is left to Vercel.
 */
import { createServer } from "./serve-like-vercel.mjs";

const args = process.argv.slice(2);
const local = args.includes("--local");
const sitemap = args.includes("--sitemap");
const baseArg = args.find((arg) => arg.startsWith("http"));

const NOT_FOUND = ["/this-does-not-exist-xyz", "/wp-admin", "/zzz-unknown/deep/path", "/nope.txt"];
const FOUND = [
  "/",
  "/about",
  "/subscribe",
  "/books",
  "/books/blind-spots",
  "/writing",
  "/writing/every-generation-was-sure-it-was",
  "/answers/did-the-resurrection-actually-happen",
  "/study/bible/john/3",
  "/tools/verse-finder",
  "/admin/login",
  "/support/thanks",
  "/downloads/thanks",
  "/sitemap.xml",
  "/llms.txt",
];

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

async function statusOf(url) {
  const response = await fetch(url, { redirect: "manual" });
  const type = response.headers.get("content-type") ?? "";
  const body = type.includes("text/html") || type.includes("xml") || type.includes("text/plain") ? await response.text() : "";
  return { status: response.status, type, body };
}

async function expectStatus(base, path, want, { html = false } = {}) {
  const url = new URL(path, base).href;
  let got;
  try {
    got = await statusOf(url);
  } catch (err) {
    return `${path} failed to load (${err.message})`;
  }
  if (got.status !== want) return `${path} returned ${got.status}, expected ${want}`;
  if (html && !got.type.includes("text/html")) return `${path} content-type is ${got.type || "(none)"}, expected text/html`;
  if (html && want === 404 && !got.body.includes("There is no page here.")) {
    return `${path} is a 404 but the body does not say there is no page here`;
  }
  return null;
}

async function mapPool(items, limit, fn) {
  const failures = [];
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const item = items[cursor++];
      const failure = await fn(item);
      if (failure) failures.push(failure);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return failures;
}

async function sitemapPaths(base) {
  const index = await statusOf(new URL("/sitemap.xml", base).href);
  if (index.status !== 200) throw new Error(`/sitemap.xml returned ${index.status}`);
  const locs = [...index.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (locs.length < 10) throw new Error(`sitemap has ${locs.length} URLs; expected the built sitemap`);
  return locs.map((loc) => {
    const url = new URL(loc);
    return url.pathname + url.search;
  });
}

async function main() {
  if (!local && !baseArg) {
    console.error("Usage: node scripts/verify-status.mjs --local [--sitemap] | <base-url> [--sitemap]");
    process.exit(1);
  }
  let server;
  let base = baseArg;
  if (local) {
    server = createServer();
    const port = await listen(server);
    base = `http://127.0.0.1:${port}`;
    console.log(`[verify-status] ${base}`);
  }
  const failures = [];
  try {
    for (const path of NOT_FOUND) {
      const failure = await expectStatus(base, path, 404, { html: true });
      if (failure) failures.push(failure);
    }
    for (const path of FOUND) {
      const failure = await expectStatus(base, path, 200);
      if (failure) failures.push(failure);
    }
    if (!local) {
      const feed = await expectStatus(base, "/rss.xml", 200);
      if (feed) failures.push(feed);
    }
    if (sitemap) {
      const paths = await sitemapPaths(base);
      console.log(`[verify-status] checking ${paths.length} sitemap URLs`);
      const missed = await mapPool(paths, 8, (path) => expectStatus(base, path, 200));
      failures.push(...missed);
    }
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
  }
  if (failures.length) {
    for (const failure of failures.slice(0, 40)) console.error(`[verify-status] ${failure}`);
    if (failures.length > 40) console.error(`[verify-status] … and ${failures.length - 40} more`);
    process.exit(1);
  }
  console.log("[verify-status] ok");
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/")) || process.argv[1]?.endsWith("verify-status.mjs");
if (isMain) {
  main().catch((err) => {
    console.error(`[verify-status] ${err.message}`);
    process.exit(1);
  });
}
