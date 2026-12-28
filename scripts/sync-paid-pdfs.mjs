#!/usr/bin/env node
/**
 * sync-paid-pdfs.mjs: the ebooks buyers download are the ones in this repo.
 *
 * A buyer's PDF is streamed from the private store (server/storefront-pdf.ts),
 * a copy uploaded once by hand. So a corrected book in the repo never reached
 * a buyer. This runs in the production build and copies up a sold ebook whose
 * file differs from the store's. It never deletes, and it touches only the
 * books built from content/books-src/: the elder booklets have no source
 * folder here, so their copies in the store are left alone.
 *
 *   node scripts/sync-paid-pdfs.mjs             production build only; elsewhere it says so and stops
 *   node scripts/sync-paid-pdfs.mjs --dry-run   list what is sold and what file it is
 *
 * A failure here is printed and never fails the build: the old copy still sells.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PREFIX = "storefront-pdfs";

/** folder under client/public/ebook/ -> the name the checkout and the store use. */
export function soldEbooks() {
  const src = fs.readFileSync(path.join(ROOT, "client/src/lib/booksShelfPricing.ts"), "utf8");
  const block = /BOOKS_SHELF_CHECKOUT_SLUG[^{]*\{([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  return [...block.matchAll(/"?([a-z0-9-]+)"?:\s*"([a-z0-9-]+)"/g)].map(([, folder, slug]) => {
    const meta = path.join(ROOT, "content/books-src", folder, "book.json");
    if (!fs.existsSync(meta)) return null;
    const file = path.join(ROOT, "client/public/ebook", folder, JSON.parse(fs.readFileSync(meta, "utf8")).files.pdf);
    return { folder, slug, file: fs.existsSync(file) ? file : null };
  }).filter(Boolean);
}

const md5 = (buf) => crypto.createHash("md5").update(buf).digest("hex");

async function main() {
  const books = soldEbooks();
  if (process.argv.includes("--dry-run")) {
    for (const b of books) console.log(`${b.slug}  ${b.file ? path.relative(ROOT, b.file) : "NO FILE"}`);
    return;
  }
  const token = process.env.STOREFRONT_PDF_BLOB_READ_WRITE_TOKEN;
  if (process.env.VERCEL_ENV !== "production" || !token) {
    console.log("[paid-pdfs] not a production build with the store's key; nothing copied");
    return;
  }
  const { get, put } = await import("@vercel/blob");
  let copied = 0;
  for (const b of books) {
    if (!b.file) { console.warn(`[paid-pdfs] ${b.slug}: no file in the repo, store left as it is`); continue; }
    try {
      const mine = fs.readFileSync(b.file);
      const key = `${PREFIX}/${b.slug}.pdf`;
      const there = await get(key, { access: "private", token, useCache: false }).catch(() => null);
      const theirs = there?.stream ? Buffer.from(await new Response(there.stream).arrayBuffer()) : null;
      if (theirs && md5(theirs) === md5(mine)) continue;
      await put(key, mine, { access: "private", token, contentType: "application/pdf", addRandomSuffix: false, allowOverwrite: true });
      copied++;
      console.log(`[paid-pdfs] ${b.slug}: ${theirs ? "updated" : "added"}`);
    } catch (e) {
      console.warn(`[paid-pdfs] ${b.slug}: not copied (${e.message}); the store's copy is unchanged`);
    }
  }
  console.log(`[paid-pdfs] ${books.length} sold ebooks checked, ${copied} copied`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
