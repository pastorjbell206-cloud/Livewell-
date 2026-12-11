#!/usr/bin/env node
/**
 * Unknown slugs are 404 for a browser and for Googlebot. Real pages stay 200.
 *
 *   pnpm run build && pnpm run prerender && node scripts/verify-slug-404.mjs
 *
 * Uses the built dist and scripts/serve-like-vercel.mjs. No address is sent
 * anywhere. The preview on Vercel is behind SSO; this is the same router.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "./serve-like-vercel.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist/public");

if (!fs.existsSync(path.join(DIST, "404.html"))) {
  console.error("[slug-404] no dist/public/404.html. Run: pnpm run build && pnpm run prerender");
  process.exit(1);
}

const AGENTS = [
  ["browser", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"],
  ["googlebot", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"],
];
const ROWS = [
  ["/writing/no-such-essay", 404],
  ["/books/no-such-book", 404],
  ["/this-does-not-exist", 404],
  ["/", 200],
  ["/subscribe", 200],
  ["/books/blind-spots", 200],
  ["/books/a-higher-allegiance", 200],
  ["/writing/every-generation-was-sure-it-was", 200],
  ["/about", 200],
];

const server = createServer();
const port = await new Promise((resolve) => {
  server.listen(0, "127.0.0.1", () => resolve(server.address().port));
});
const base = `http://127.0.0.1:${port}`;
const failures = [];
try {
  for (const [who, agent] of AGENTS) {
    for (const [href, want] of ROWS) {
      const res = await fetch(base + href, { headers: { "user-agent": agent }, redirect: "manual" });
      const body = want === 404 ? await res.text() : "";
      const sentence = want !== 404 || body.includes("There is no page here.");
      if (res.status !== want || !sentence) failures.push(`${who} ${href} -> ${res.status}, want ${want}`);
      else console.log(`[slug-404] ${who} ${res.status} ${href}`);
    }
  }
} finally {
  await new Promise((resolve) => server.close(resolve));
}
if (failures.length) {
  for (const f of failures) console.error(`[slug-404] ${f}`);
  process.exit(1);
}
console.log("[slug-404] ok");
