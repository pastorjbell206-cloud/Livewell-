#!/usr/bin/env node
/**
 * Upload the Blind Spots buyer files to the private Blob store.
 *
 * The files are not in git. This checks them, then writes over the fixed
 * paths. A later upload of the same path replaces the file. No deploy.
 *
 *   EBOOK_BLOB_READ_WRITE_TOKEN=... node scripts/upload-ebook.mjs --epub file.epub --pdf file.pdf
 *   node scripts/upload-ebook.mjs --epub file.epub --pdf file.pdf --dry-run
 *
 * Checks, before any upload: extension, epubcheck with 0 errors, pdfinfo
 * with a title, size under 25 MB, and a sha256 for the record.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";

const MAX_BYTES = 25 * 1024 * 1024;
const PATHS = {
  epub: "ebooks/blind-spots/Blind-Spots_James-C-Bell.epub",
  pdf: "ebooks/blind-spots/Blind-Spots_James-C-Bell.pdf",
};

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : "";
}

function fail(message) {
  console.error(`[upload-ebook] ${message}`);
  process.exit(1);
}

function sha256(file) {
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function checkSize(file, label) {
  const size = fs.statSync(file).size;
  if (size <= 0 || size > MAX_BYTES) fail(`${label} is ${size} bytes. It must be under 25 MB.`);
  return size;
}

function checkEpub(file) {
  const run = spawnSync("epubcheck", [file], { encoding: "utf8" });
  if (run.error && run.error.code === "ENOENT") fail("epubcheck is not installed.");
  const out = `${run.stdout ?? ""}\n${run.stderr ?? ""}`;
  if (run.status !== 0 || !/0 errors/.test(out)) {
    console.error(out);
    fail("epubcheck did not report 0 errors.");
  }
}

function checkPdf(file) {
  const run = spawnSync("pdfinfo", [file], { encoding: "utf8" });
  if (run.error && run.error.code === "ENOENT") fail("pdfinfo is not installed.");
  if (run.status !== 0) fail("pdfinfo could not open the PDF.");
  const title = (run.stdout.match(/^Title:\s+(.+)$/m) ?? [])[1]?.trim() ?? "";
  if (!title) fail("pdfinfo did not find a title.");
  const pages = (run.stdout.match(/^Pages:\s+(\d+)$/m) ?? [])[1] ?? "";
  console.log(`[upload-ebook] PDF title: ${title}`);
  if (pages) console.log(`[upload-ebook] PDF pages: ${pages}`);
}

const epub = arg("--epub");
const pdf = arg("--pdf");
const dry = process.argv.includes("--dry-run");
if (!epub || !pdf) fail("Pass --epub and --pdf.");
if (path.extname(epub).toLowerCase() !== ".epub") fail("The EPUB argument must end in .epub.");
if (path.extname(pdf).toLowerCase() !== ".pdf") fail("The PDF argument must end in .pdf.");
if (!fs.existsSync(epub) || !fs.existsSync(pdf)) fail("A file path does not exist.");

checkSize(epub, "EPUB");
checkSize(pdf, "PDF");
checkEpub(epub);
checkPdf(pdf);
console.log(`[upload-ebook] EPUB sha256 ${sha256(epub)}`);
console.log(`[upload-ebook] PDF sha256 ${sha256(pdf)}`);

if (dry) {
  console.log("[upload-ebook] dry run. Nothing uploaded.");
  process.exit(0);
}

const token = process.env.EBOOK_BLOB_READ_WRITE_TOKEN?.trim();
if (!token) fail("EBOOK_BLOB_READ_WRITE_TOKEN is not set. The public BLOB_READ_WRITE_TOKEN is the wrong store.");

for (const [kind, pathname] of Object.entries(PATHS)) {
  const file = kind === "epub" ? epub : pdf;
  const result = await put(pathname, fs.readFileSync(file), {
    access: "private",
    token,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: kind === "epub" ? "application/epub+zip" : "application/pdf",
  });
  console.log(`[upload-ebook] wrote ${result.pathname}`);
}
