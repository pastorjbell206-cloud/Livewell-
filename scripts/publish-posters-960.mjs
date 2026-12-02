#!/usr/bin/env node
/**
 * publish-posters-960.mjs: upload the 960-pixel copies of the films' player
 * posters to the site's video store, beside the posters they were cut from,
 * and write the list of those the store holds
 * (client/src/data/film-posters-960.json), which is what lets the player
 * offer one (scripts/lib/film-posters.mjs says why).
 *
 *   node film/tools/make-posters-960.mjs               make them first
 *   node scripts/publish-posters-960.mjs --dry-run     say what would upload; touch nothing
 *   node scripts/publish-posters-960.mjs               upload what is missing, write the list
 *   node scripts/publish-posters-960.mjs --only john-3-16,one-story
 *   node scripts/publish-posters-960.mjs --list-only   upload nothing; write the list from what the store holds now
 *
 * It works as scripts/publish-thumbs.mjs does. A copy already in the store
 * at the right size is skipped (a HEAD request), so a run that stopped can
 * be run again. After the upload every listed poster's copy is asked for
 * once more, and only the ones that answer go into the list. Then commit
 * client/src/data/film-posters-960.json: until that is merged the player
 * goes on showing the full poster.
 *
 * The upload key: the Vercel CLI is logged in on James's Mac; this script
 * links an empty temporary folder to the project, pulls its production
 * variables there, reads BLOB_READ_WRITE_TOKEN into memory, uploads with
 * `vercel blob put`, and deletes the folder. The key is never printed or
 * written anywhere else.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

import { inStore } from "./lib/film-thumbs.mjs";
import { HOST, POSTER_KINDS, POSTER_MANIFEST, listedPosters, posterFile, posterPath, writePosterManifest } from "./lib/film-posters.mjs";

const PROJECT = "livewell-tn9v";
const TEAM = "team_4ecrw7DznCbM9HwFxxWWyM74";
const NPX = ["--cache", "/private/tmp/npm-cache-film", "--yes", "vercel"];

const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
const LIST_ONLY = args.includes("--list-only");
const onlyAt = args.indexOf("--only");
const ONLY = onlyAt >= 0 ? new Set((args[onlyAt + 1] ?? "").split(",").map((s) => s.trim()).filter(Boolean)) : null;
if (onlyAt >= 0 && !ONLY.size) {
  console.error("usage: node scripts/publish-posters-960.mjs [--dry-run] [--list-only] [--only <slug,...>]");
  process.exit(1);
}

const cards = listedPosters();
if (ONLY) for (const id of ONLY) if (!cards.some((c) => c.id === id)) {
  console.error(`${id}: not a film or wide remade film the site lists`);
  process.exit(1);
}
const chosen = cards.filter((c) => !ONLY || ONLY.has(c.id)).map((c) => ({ ...c, from: posterFile(c.kind, c.id), to: posterPath(c.kind, c.id) }));
const mb = (n) => `${(n / 1e6).toFixed(2)} MB`;

/** Ask the store about many files, a few at a time. */
async function sizes(list) {
  const out = new Map();
  for (let i = 0; i < list.length; i += 12) {
    const part = list.slice(i, i + 12);
    const got = await Promise.all(part.map((c) => inStore(c.to ?? posterPath(c.kind, c.id))));
    part.forEach((c, j) => out.set(`${c.kind}/${c.id}`, got[j]));
  }
  return out;
}

if (!LIST_ONLY) {
  const unmade = chosen.filter((c) => !fs.existsSync(c.from));
  if (unmade.length) {
    console.error(`${unmade.length} copies are not made yet (run node film/tools/make-posters-960.mjs):\n  ${unmade.slice(0, 12).map((c) => c.to).join("\n  ")}${unmade.length > 12 ? "\n  ..." : ""}`);
    process.exit(1);
  }
  const held = await sizes(chosen);
  const todo = chosen.filter((c) => held.get(`${c.kind}/${c.id}`) !== fs.statSync(c.from).size);
  const bytes = todo.reduce((n, c) => n + fs.statSync(c.from).size, 0);
  console.log(`${chosen.length} posters chosen. Already in the store at the right size: ${chosen.length - todo.length}. To upload: ${todo.length} files, ${mb(bytes)}.`);
  if (DRY) {
    for (const k of POSTER_KINDS) {
      const n = todo.filter((c) => c.kind === k);
      if (n.length) console.log(`  would upload ${n.length} to ${HOST}/${k}/ (${mb(n.reduce((s, c) => s + fs.statSync(c.from).size, 0))}), such as ${n[0].to}`);
    }
    console.log(`Dry run: nothing was uploaded, and ${POSTER_MANIFEST} was not touched.`);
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

// ---- the list: every listed poster whose copy the store answers for ----
const now = await sizes(cards);
const have = Object.fromEntries(POSTER_KINDS.map((k) => [k, cards.filter((c) => c.kind === k && now.get(`${k}/${c.id}`) > 0).map((c) => c.id)]));
const changed = writePosterManifest(have);
const total = POSTER_KINDS.reduce((n, k) => n + have[k].length, 0);
console.log(`${total} of ${cards.length} posters have a 960 copy in the store (${POSTER_KINDS.map((k) => `${k} ${have[k].length}`).join(", ")}).`);
console.log(changed ? `wrote ${POSTER_MANIFEST}. Commit it and merge: the player offers the smaller copy from then on.` : `${POSTER_MANIFEST} is current.`);
if (total < cards.length) console.log("A film with no copy goes on showing its full poster.");
