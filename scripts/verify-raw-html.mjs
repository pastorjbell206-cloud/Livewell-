#!/usr/bin/env node
/**
 * After prerender, every sitemap URL should have a title, one h1, and enough
 * words and links for a crawler that does not run JavaScript.
 *
 * Warns by default. Set FAIL_ON_SHORT=1 to fail the build.
 *
 *   pnpm run build && pnpm run prerender && node scripts/verify-raw-html.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist/public");
const FAIL = process.env.FAIL_ON_SHORT === "1";

/** Pages that are short on purpose. Add a reason. */
const ALLOW_SHORT = {
  "/family/devotions/advent-1": "a short family devotion by design",
};

function wordsOf(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/g, " ");
  return text.split(/\s+/).filter((w) => w.length > 1).length;
}

function check(pathname) {
  const file = pathname === "/" ? path.join(DIST, "index.html") : path.join(DIST, pathname.replace(/^\//, ""), "index.html");
  if (!fs.existsSync(file)) return `${pathname}: no prerendered file`;
  const html = fs.readFileSync(file, "utf8");
  const problems = [];
  if (!/<title>[^<]+<\/title>/i.test(html)) problems.push("no title");
  if (!/name="description"/i.test(html)) problems.push("no description");
  if (!/rel="canonical"/i.test(html)) problems.push("no canonical");
  const h1 = html.match(/<h1\b/gi) || [];
  if (h1.length !== 1) problems.push(`${h1.length} h1`);
  const words = wordsOf(html);
  if (words < 120 && !ALLOW_SHORT[pathname]) problems.push(`${words} words`);
  const links = (html.match(/<a href="\//g) || []).length;
  if (links < 10) problems.push(`${links} links`);
  return problems.length ? `${pathname}: ${problems.join(", ")}` : "";
}

const sitemap = path.join(DIST, "sitemap.xml");
if (!fs.existsSync(sitemap)) {
  console.error("[raw-html] no dist/public/sitemap.xml. Copy it in after pnpm run sitemap, or run the sitemap before vite build.");
  process.exit(FAIL ? 1 : 0);
}
const locs = [...fs.readFileSync(sitemap, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname.replace(/\/+$/, "") || "/");
const failures = locs.map(check).filter(Boolean);
console.log(`[raw-html] ${locs.length} urls, ${failures.length} short or incomplete`);
for (const line of failures.slice(0, 40)) console.log(`  ${line}`);
if (failures.length > 40) console.log(`  … ${failures.length - 40} more`);
if (FAIL && failures.length) process.exit(1);
