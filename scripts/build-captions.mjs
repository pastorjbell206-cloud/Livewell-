#!/usr/bin/env node
/**
 * build-captions.mjs: captions for every hosted video, as WebVTT files the
 * site's player attaches when a film starts, so a deaf viewer, or anyone
 * with the sound off, reads what is said in time with the film.
 *
 *   client/public/captions/films/<slug>.vtt     every live narrated film, from
 *       film/<slug>/timeline.json (the recorded voice's own line times)
 *   client/public/captions/shorts/<id>.vtt      every listed Short, from the
 *       .srt made with it
 *   client/public/captions/remakes/<slug>.vtt   every remade film, from its
 *       Captions.srt
 *   client/public/captions/films/<the welcome film>.vtt   the front page's
 *       film (client/src/data/site-intro.json), from its timeline.json like
 *       any narrated film; it has its own player (pages/home/HomeIntro.tsx)
 *
 * Nothing is typed: the words are the films' own (scripts/lib/captions.mjs
 * has the rules, and how a long line is cut into captions without changing a
 * word). Only what the site lists gets a file, so a Short James is holding
 * has none; a file for something no longer listed is removed.
 *
 *   node scripts/build-captions.mjs          write (on James's Mac)
 *   node scripts/build-captions.mjs --check  fail if a file is stale, missing, extra or unsound
 *
 * The Shorts and the remade films are made outside the repo
 * (scripts/lib/shorts-source.mjs). Where that folder is absent (CI) their
 * captions cannot be rebuilt, so --check holds the committed files instead:
 * one sound file for each listed video and no other. The narrated films'
 * captions are rebuilt and compared everywhere. Run this after
 * build-narrated-films.mjs or build-shorts.mjs changes what is listed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { cuesFromSrt, cuesFromTimeline, toVtt, vttProblems, vttWords } from "./lib/captions.mjs";
import { isHeld, readRemakes, readShorts, sourceExists } from "./lib/shorts-source.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const OUT = "client/public/captions";
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const live = read("scripts/narrated-films-live.json");
const shorts = read("client/src/data/shorts.json").shorts;
const remakes = read("client/src/data/remakes.json").remakes;
/** The front page's welcome film: not in the library, but a film of the same make. */
const intro = read("client/src/data/site-intro.json");
const HAVE_SRC = sourceExists();
const bad = [];

/** file (under OUT) -> its text, for everything that can be built here. */
const built = new Map();
/** Every file there must be, whether or not it can be built here. */
const wanted = new Set();

const fromTimeline = [...new Set([...live, intro.slug])];
for (const slug of fromTimeline) {
  const timeline = read(`film/${slug}/timeline.json`);
  const vtt = toVtt(cuesFromTimeline(timeline));
  // every spoken word, in order, and nothing else
  const spoken = timeline.chapters.flatMap((c) => (c.lines ?? []).map((l) => l.text)).join(" ").replace(/\s+/g, " ").trim();
  if (vttWords(vtt) !== spoken) bad.push(`films/${slug}: the captions' words are not the film's words`);
  built.set(`films/${slug}.vtt`, vtt);
  wanted.add(`films/${slug}.vtt`);
}
for (const s of shorts) {
  if (isHeld(s.id)) bad.push(`shorts/${s.id}: held for James and must have no captions`);
  wanted.add(`shorts/${s.id}.vtt`);
}
for (const r of remakes) wanted.add(`remakes/${r.slug}.vtt`);

if (HAVE_SRC) {
  const srcShorts = new Map(readShorts().shorts.map((s) => [s.id, s]));
  for (const s of shorts) {
    const src = srcShorts.get(s.id);
    if (!src) {
      bad.push(`shorts/${s.id}: listed, but not in the videos' folder`);
      continue;
    }
    built.set(`shorts/${s.id}.vtt`, toVtt(cuesFromSrt(fs.readFileSync(src.captions, "utf8"))));
  }
  const srcRemakes = new Map(readRemakes().map((r) => [r.slug, r]));
  for (const r of remakes) {
    const src = srcRemakes.get(r.slug);
    if (!src || !fs.existsSync(src.captions)) {
      bad.push(`remakes/${r.slug}: no Captions.srt in its folder`);
      continue;
    }
    built.set(`remakes/${r.slug}.vtt`, toVtt(cuesFromSrt(fs.readFileSync(src.captions, "utf8"))));
  }
}

// The words under the welcome film are the words it speaks.
{
  const said = plain(vttWords(built.get(`films/${intro.slug}.vtt`)));
  if (said !== plain(intro.lines.join(" "))) bad.push(`films/${intro.slug}: the words under the welcome film (site-intro.json) are not the words its timeline speaks`);
}

// A caption never runs past its film's end (the film's own length, as the site lists it).
const lengthOf = new Map([
  ...fromTimeline.map((s) => [`films/${s}.vtt`, read(`film/${s}/timeline.json`).length]),
  ...shorts.map((s) => [`shorts/${s.id}.vtt`, s.seconds]),
  ...remakes.map((r) => [`remakes/${r.slug}.vtt`, r.seconds]),
]);
function sound(file, vtt) {
  for (const p of vttProblems(vtt)) bad.push(`${file}: ${p}`);
  const last = [...vtt.matchAll(/--> (\d\d):(\d\d):(\d\d)\.(\d\d\d)/g)].pop();
  if (last) {
    const end = Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3]) + Number(last[4]) / 1000;
    // a listed length is rounded to the second
    if (end > lengthOf.get(file) + 1.5) bad.push(`${file}: its last caption ends at ${end}s, after the film's ${lengthOf.get(file)}s`);
  }
}

const onDisk = [];
for (const kind of ["films", "shorts", "remakes"]) {
  const dir = path.join(ROOT, OUT, kind);
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith(".vtt")) onDisk.push(`${kind}/${f}`);
}

let stale = 0;
let wrote = 0;
let bytes = 0;
for (const file of [...wanted].sort()) {
  const full = path.join(ROOT, OUT, file);
  const now = fs.existsSync(full) ? fs.readFileSync(full, "utf8") : null;
  const next = built.get(file) ?? now;
  if (next === null) {
    bad.push(`${file}: missing, and it can only be made on the Mac that holds the videos' folder`);
    continue;
  }
  sound(file, next);
  bytes += Buffer.byteLength(next);
  if (next === now) continue;
  if (CHECK) {
    console.error(`stale: ${OUT}/${file} (run node scripts/build-captions.mjs)`);
    stale++;
  } else {
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, next);
    wrote++;
  }
}
for (const file of onDisk) {
  if (wanted.has(file)) continue;
  if (CHECK) {
    console.error(`extra: ${OUT}/${file} is for nothing the site lists (run node scripts/build-captions.mjs)`);
    stale++;
  } else {
    fs.rmSync(path.join(ROOT, OUT, file));
    console.log(`removed ${OUT}/${file}`);
  }
}

// The Shorts' and remade films' captions carry their own scripts' words: hold the first words of each to its script.
const shortWords = read("client/src/data/short-words.json");
for (const s of shorts) {
  const full = path.join(ROOT, OUT, `shorts/${s.id}.vtt`);
  if (!fs.existsSync(full)) continue;
  const said = plain(vttWords(fs.readFileSync(full, "utf8")));
  const first = plain(shortWords[s.id]?.[0]?.text ?? "").split(" ").slice(0, 4).join(" ");
  if (first && !said.includes(first)) bad.push(`shorts/${s.id}: its captions do not hold its script's opening words ("${first}")`);
}

if (bad.length) {
  console.error(bad.join("\n"));
  process.exit(1);
}
if (stale) process.exit(1);
const where = HAVE_SRC ? "" : " (the videos' folder is not on this machine: the Shorts' and remade films' files were checked, not rebuilt)";
console.log(`${wanted.size} caption files (${live.length} films, ${shorts.length} Shorts, ${remakes.length} remade films${live.includes(intro.slug) ? "" : ", the welcome film"}), ${(bytes / 1e6).toFixed(2)} MB${CHECK ? ", all current and sound" : `, ${wrote} written`}${where}`);
