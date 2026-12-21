#!/usr/bin/env node
/**
 * validate-book-reviews.mjs: every reviewed book has a slug, a page, and
 * the approved review text. Fails if a review is empty, carries an em-dash,
 * or names a church the standing rule keeps off the site.
 *
 *   node scripts/validate-book-reviews.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "client/src/data/book-reviews.json");
const APP = fs.readFileSync(path.join(ROOT, "client/src/App.tsx"), "utf8");

const FORBIDDEN = /Redemption Church|Gather Church|First Baptist Church of Fenton|former church|former atheist/i;
const problems = [];

if (!fs.existsSync(FILE)) {
  console.error("[book-reviews] client/src/data/book-reviews.json is missing");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
const reviews = Array.isArray(data.reviews) ? data.reviews : [];
if (!reviews.length) problems.push("no reviews listed");
if (!APP.includes('path="/books/reviews"')) problems.push("App.tsx has no /books/reviews route");
if (!APP.includes('path="/books/reviews/:slug"')) problems.push("App.tsx has no /books/reviews/:slug route");

const slugs = new Set();
for (const r of reviews) {
  if (!r?.slug || !/^[a-z0-9-]+$/.test(r.slug)) problems.push(`bad slug: ${r?.slug}`);
  if (slugs.has(r.slug)) problems.push(`duplicate slug: ${r.slug}`);
  slugs.add(r.slug);
  if (r.href !== `/books/reviews/${r.slug}`) problems.push(`${r.slug}: href must be /books/reviews/${r.slug}`);
  if (!r.title || !r.author || !r.publisher || !r.year) problems.push(`${r.slug}: missing title, author, publisher or year`);
  if (!Array.isArray(r.paragraphs) || r.paragraphs.length < 1) problems.push(`${r.slug}: no review paragraphs`);
  const text = (r.paragraphs || []).join("\n\n");
  if (text.includes("—")) problems.push(`${r.slug}: review text contains an em-dash`);
  if (FORBIDDEN.test(text) || FORBIDDEN.test(JSON.stringify(r))) problems.push(`${r.slug}: names a church the standing rule keeps off the site`);
}

const wolfe = reviews.find((r) => r.slug === "the-case-for-christian-nationalism");
if (!wolfe) problems.push("The Case for Christian Nationalism is not on the review shelf");
else {
  const text = wolfe.paragraphs.join("\n\n");
  if (!text.startsWith("Stephen Wolfe's The Case for Christian Nationalism deserves a fair hearing.")) {
    problems.push("Wolfe review does not open with the approved first sentence");
  }
  if (!text.endsWith("He took up a cross.")) problems.push("Wolfe review does not end with the approved last sentence");
}

const notice = data.esvNotice || "";
if (!notice.includes("ESV Text Edition: 2025")) problems.push("ESV notice is missing the 2025 text edition line");

if (problems.length) {
  console.error(`[book-reviews] ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`[book-reviews] clean: ${reviews.length} review(s) on /books/reviews`);
