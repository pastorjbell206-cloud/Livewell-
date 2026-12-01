#!/usr/bin/env node
/**
 * publish-shorts.mjs: upload the one-minute Shorts and the remade essay and
 * sermon films to the site's video store, where the site's own player reads
 * them (James, 2026-12-01: "Host on the site").
 *
 *   node scripts/publish-shorts.mjs                 everything the site lists
 *   node scripts/publish-shorts.mjs --dry-run       say what would upload; touch nothing
 *   node scripts/publish-shorts.mjs --only a01,the-cross-and-the-sword
 *
 * For each Short in client/src/data/shorts.json it uploads the 720p MP4 and
 * the cover to the Vercel Blob store "livewell-films" as shorts/<id>.mp4 and
 * shorts/<id>-cover.jpg; for each film in remakes.json, the MP4 and its
 * poster (film/out/remakes/<slug>-poster.jpg, made by
 * film/tools/remake-posters.mjs) as remakes/<slug>.mp4 and
 * remakes/<slug>-poster.jpg. A file already in the store at the right size is
 * skipped (a HEAD request), so a run that stopped can be run again. At the
 * end every video is checked: 200, the right length, and 206 to a range
 * request, which seeking needs.
 *
 * Only what the committed data lists is uploaded, so run
 * scripts/build-shorts.mjs first (this script refuses when the data is
 * stale). The Shorts James is holding are not in that data and are refused
 * here by id as well.
 *
 * The upload key: as scripts/publish-narrated-films.mjs. The Vercel CLI is
 * logged in on James's Mac; this script links an empty temporary folder to
 * the project, pulls its production variables there, reads
 * BLOB_READ_WRITE_TOKEN into memory, uploads with `vercel blob put`, and
 * deletes the folder. The key is never printed or written anywhere else.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { HOST, isHeld, readRemakes, readShorts, sourceExists, SRC } from "./lib/shorts-source.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROJECT = "livewell-tn9v";
const TEAM = "team_4ecrw7DznCbM9HwFxxWWyM74";
const NPX = ["--cache", "/private/tmp/npm-cache-film", "--yes", "vercel"];

const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
const onlyAt = args.indexOf("--only");
const ONLY = onlyAt >= 0 ? new Set((args[onlyAt + 1] ?? "").split(",").map((s) => s.trim()).filter(Boolean)) : null;
if (onlyAt >= 0 && !ONLY.size) {
  console.error("usage: node scripts/publish-shorts.mjs [--dry-run] [--only <id,...>]");
  process.exit(1);
}

if (!sourceExists()) {
  console.error(`The videos' folder is not here: ${SRC}`);
  process.exit(1);
}
// The committed data must be what the folder gives: only listed videos go up.
try {
  execFileSync("node", [path.join(ROOT, "scripts/build-shorts.mjs"), "--check"], { stdio: ["ignore", "ignore", "pipe"] });
} catch (e) {
  console.error(`The Shorts data is stale. Run node scripts/build-shorts.mjs and commit it first.\n${e.stderr ?? ""}`);
  process.exit(1);
}

const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const listedShorts = new Set(read("client/src/data/shorts.json").shorts.map((s) => s.id));
const listedRemakes = new Set(read("client/src/data/remakes.json").remakes.map((r) => r.slug));

/** { name, video: { from, to }, picture: { from, to } } for everything the site lists. */
const jobs = [];
const problems = [];
for (const s of readShorts().shorts) {
  if (!listedShorts.has(s.id) || isHeld(s.id)) continue;
  jobs.push({ name: s.id, files: [{ from: s.video, to: `shorts/${s.id}.mp4`, type: "video/mp4" }, { from: s.cover, to: `shorts/${s.id}-cover.jpg`, type: "image/jpeg" }] });
}
for (const r of readRemakes()) {
  if (!listedRemakes.has(r.slug)) continue;
  const poster = path.join(ROOT, "film/out/remakes", `${r.slug}-poster.jpg`);
  if (!fs.existsSync(poster)) problems.push(`${r.slug}: no poster at film/out/remakes/${r.slug}-poster.jpg (run node film/tools/remake-posters.mjs)`);
  jobs.push({ name: r.slug, files: [{ from: r.video, to: `remakes/${r.slug}.mp4`, type: "video/mp4" }, { from: poster, to: `remakes/${r.slug}-poster.jpg`, type: "image/jpeg" }] });
}
const chosen = ONLY ? jobs.filter((j) => ONLY.has(j.name)) : jobs;
if (ONLY) for (const id of ONLY) if (!jobs.some((j) => j.name === id)) problems.push(`${id}: not a Short or a remade film the site lists${isHeld(id) ? " (held for James)" : ""}`);
const wanted = chosen.flatMap((j) => j.files);
const relevant = problems.filter((p) => !ONLY || [...ONLY].some((id) => p.startsWith(`${id}:`)));
if (relevant.length) {
  console.error(relevant.join("\n"));
  process.exit(1);
}

/** What the store already holds of a file: its length, or -1. */
async function inStore(to) {
  try {
    const r = await fetch(`${HOST}/${to}`, { method: "HEAD" });
    return r.status === 200 ? Number(r.headers.get("content-length")) : -1;
  } catch {
    return -1;
  }
}
const mb = (n) => `${(n / 1e6).toFixed(1)} MB`;
const todo = [];
let have = 0;
for (const f of wanted) {
  f.size = fs.statSync(f.from).size;
  if ((await inStore(f.to)) === f.size) have++;
  else todo.push(f);
}
const bytes = todo.reduce((n, f) => n + f.size, 0);
console.log(`${chosen.length} videos chosen (${wanted.length} files). Already in the store at the right size: ${have}. To upload: ${todo.length} files, ${mb(bytes)}.`);
if (DRY) {
  for (const f of todo) console.log(`  would upload ${f.to} (${mb(f.size)})`);
  console.log("Dry run: nothing was uploaded.");
  process.exit(0);
}

if (todo.length) {
  // ---- the upload key, held in memory only ----
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "livewell-blob-"));
  let token = "";
  try {
    const quiet = { cwd: tmp, stdio: ["ignore", "ignore", "pipe"] };
    execFileSync("npx", [...NPX, "link", "--yes", "--scope", TEAM, "--project", PROJECT], quiet);
    execFileSync("npx", [...NPX, "env", "pull", ".env.local", "--yes", "--environment", "production"], quiet);
    const env = fs.readFileSync(path.join(tmp, ".env.local"), "utf8");
    token = (env.match(/^BLOB_READ_WRITE_TOKEN="?([^"\n]+)"?$/m) || [])[1] || "";
    if (!token) throw new Error("the project's variables hold no BLOB_READ_WRITE_TOKEN (is the store still connected?)");
    let n = 0;
    for (const f of todo) {
      execFileSync("npx", [...NPX, "blob", "put", f.from, "--access", "public", "--pathname", f.to, "--content-type", f.type, "--force"], {
        cwd: tmp,
        stdio: ["ignore", "ignore", "pipe"],
        env: { ...process.env, BLOB_READ_WRITE_TOKEN: token },
      });
      console.log(`uploaded ${++n} of ${todo.length}: ${f.to} (${mb(f.size)})`);
    }
  } catch (e) {
    const msg = String(e.stderr || e.message || e).split(token || "\u0000").join("[key]");
    console.error("upload failed (run again: what is already there is skipped):\n" + msg);
    process.exit(1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// ---- check every chosen video answers, and seeks ----
let failed = 0;
for (const j of chosen) {
  const [video, picture] = j.files;
  const url = `${HOST}/${video.to}`;
  const head = await fetch(url, { method: "HEAD" });
  const range = await fetch(url, { headers: { Range: "bytes=0-99" } });
  await range.arrayBuffer();
  const pic = await fetch(`${HOST}/${picture.to}`, { method: "HEAD" });
  const ok = head.status === 200 && Number(head.headers.get("content-length")) === video.size && range.status === 206 && pic.status === 200 && Number(pic.headers.get("content-length")) === picture.size;
  if (!ok) {
    failed++;
    console.log(`FAIL ${j.name}: video ${head.status}, ${head.headers.get("content-length")} of ${video.size} bytes, range ${range.status}, picture ${pic.status}`);
  }
}
console.log(`\n${chosen.length - failed} of ${chosen.length} videos answer (200, the right length, 206 to a range request, picture there). Uploaded this run: ${todo.length} files, ${mb(bytes)}. Skipped as already there: ${have}.`);
if (failed) process.exit(1);
console.log("Nothing on the site changes until the branch with client/src/data/shorts.json and remakes.json is merged.");
