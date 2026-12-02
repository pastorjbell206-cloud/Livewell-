#!/usr/bin/env node
/**
 * publish-thumbs.mjs: upload the film cards' small pictures to the site's
 * video store, beside the posters they were cut from, and write the list of
 * those the store holds (client/src/data/film-thumbs.json), which is what
 * lets a card ask for one (scripts/lib/film-thumbs.mjs says why).
 *
 *   node film/tools/make-thumbs.mjs               make them first
 *   node scripts/publish-thumbs.mjs --dry-run     say what would upload; touch nothing
 *   node scripts/publish-thumbs.mjs               upload what is missing, write the list
 *   node scripts/publish-thumbs.mjs --only john-3-16,a01
 *   node scripts/publish-thumbs.mjs --list-only   upload nothing; write the list from what the store holds now
 *
 * A thumbnail already in the store at the right size is skipped (a HEAD
 * request), so a run that stopped can be run again. After the upload every
 * listed card's thumbnail is asked for once more, and only the ones that
 * answer go into the list. Then commit client/src/data/film-thumbs.json:
 * until that is merged the cards go on showing the full posters.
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

import { HOST, KINDS, MANIFEST, inStore, listedCards, thumbFile, thumbPath, writeManifest } from "./lib/film-thumbs.mjs";

const PROJECT = "livewell-tn9v";
const TEAM = "team_4ecrw7DznCbM9HwFxxWWyM74";
const NPX = ["--cache", "/private/tmp/npm-cache-film", "--yes", "vercel"];

const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
const LIST_ONLY = args.includes("--list-only");
const onlyAt = args.indexOf("--only");
const ONLY = onlyAt >= 0 ? new Set((args[onlyAt + 1] ?? "").split(",").map((s) => s.trim()).filter(Boolean)) : null;
if (onlyAt >= 0 && !ONLY.size) {
  console.error("usage: node scripts/publish-thumbs.mjs [--dry-run] [--list-only] [--only <slug-or-id,...>]");
  process.exit(1);
}

const cards = listedCards();
if (ONLY) for (const id of ONLY) if (!cards.some((c) => c.id === id)) {
  console.error(`${id}: not a film, Short or remade film the site lists`);
  process.exit(1);
}
const chosen = cards.filter((c) => !ONLY || ONLY.has(c.id)).map((c) => ({ ...c, from: thumbFile(c.kind, c.id), to: thumbPath(c.kind, c.id) }));
const mb = (n) => `${(n / 1e6).toFixed(2)} MB`;

/** Ask the store about many files, a few at a time. */
async function sizes(list) {
  const out = new Map();
  for (let i = 0; i < list.length; i += 12) {
    const part = list.slice(i, i + 12);
    const got = await Promise.all(part.map((c) => inStore(c.to ?? thumbPath(c.kind, c.id))));
    part.forEach((c, j) => out.set(`${c.kind}/${c.id}`, got[j]));
  }
  return out;
}

if (!LIST_ONLY) {
  const unmade = chosen.filter((c) => !fs.existsSync(c.from));
  if (unmade.length) {
    console.error(`${unmade.length} thumbnails are not made yet (run node film/tools/make-thumbs.mjs):\n  ${unmade.slice(0, 12).map((c) => c.to).join("\n  ")}${unmade.length > 12 ? "\n  ..." : ""}`);
    process.exit(1);
  }
  const held = await sizes(chosen);
  const todo = chosen.filter((c) => held.get(`${c.kind}/${c.id}`) !== fs.statSync(c.from).size);
  const bytes = todo.reduce((n, c) => n + fs.statSync(c.from).size, 0);
  console.log(`${chosen.length} thumbnails chosen. Already in the store at the right size: ${chosen.length - todo.length}. To upload: ${todo.length} files, ${mb(bytes)}.`);
  if (DRY) {
    for (const k of KINDS) {
      const n = todo.filter((c) => c.kind === k);
      if (n.length) console.log(`  would upload ${n.length} to ${HOST}/${k}/ (${mb(n.reduce((s, c) => s + fs.statSync(c.from).size, 0))}), such as ${n[0].to}`);
    }
    console.log(`Dry run: nothing was uploaded, and ${MANIFEST} was not touched.`);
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
      for (const c of todo) {
        execFileSync("npx", [...NPX, "blob", "put", c.from, "--access", "public", "--pathname", c.to, "--content-type", "image/jpeg", "--force"], {
          cwd: tmp,
          stdio: ["ignore", "ignore", "pipe"],
          env: { ...process.env, BLOB_READ_WRITE_TOKEN: token },
        });
        if (++n % 20 === 0 || n === todo.length) console.log(`uploaded ${n} of ${todo.length}`);
      }
    } catch (e) {
      const msg = String(e.stderr || e.message || e).split(token || "\u0000").join("[key]");
      console.error("upload failed (run again: what is already there is skipped):\n" + msg);
      process.exit(1);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
}

// ---- the list: every listed card whose thumbnail the store answers for ----
const now = await sizes(cards);
const have = Object.fromEntries(KINDS.map((k) => [k, cards.filter((c) => c.kind === k && now.get(`${k}/${c.id}`) > 0).map((c) => c.id)]));
const changed = writeManifest(have);
const total = KINDS.reduce((n, k) => n + have[k].length, 0);
console.log(`${total} of ${cards.length} cards have a thumbnail in the store (${KINDS.map((k) => `${k} ${have[k].length}`).join(", ")}).`);
console.log(changed ? `wrote ${MANIFEST}. Commit it and merge: the cards use the thumbnails from then on.` : `${MANIFEST} is current.`);
if (total < cards.length) console.log("A card with no thumbnail goes on showing its full poster.");
