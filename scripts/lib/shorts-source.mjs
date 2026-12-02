/**
 * shorts-source.mjs: reads the finished one-minute Shorts and the remade
 * essay and sermon films from the folder they were made in. That folder is
 * on James's Mac and is not in the repo (it holds the videos), so both
 * scripts that need it (build-shorts.mjs, publish-shorts.mjs) read it through
 * this one module, and neither ever writes to it.
 *
 *   LIVEWELL_SHORTS_SRC   the folder, when it is not
 *                         ~/Documents/40-Social-Media/ElevenLabs/youtube-remakes
 *
 * A Short is listed only when its script, its 720p video, its cover and its
 * captions are all there. The ids in HELD are refused whatever is in the
 * folder: James is holding them (2026-12-01).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const SRC = process.env.LIVEWELL_SHORTS_SRC || path.join(os.homedir(), "Documents/40-Social-Media/ElevenLabs/youtube-remakes");
export const HOST = "https://6tank2ikr2l6p1eo.public.blob.vercel-storage.com";

/** Shorts James is holding. They reach no file the site reads, and nothing uploads them. */
const HELD_PREFIXES = ["morality__what-the-bible-says-about-homosexuality__"];
export const isHeld = (id) => HELD_PREFIXES.some((p) => String(id).startsWith(p));
/** The question pages those Shorts belong to: no Short is listed for them at all. */
export const HELD_PAGES = ["/questions/morality/what-the-bible-says-about-homosexuality"];

export const sourceExists = () => fs.existsSync(path.join(SRC, "apologetics-shorts")) && fs.existsSync(path.join(SRC, "hard-questions-6-months", "scripts"));

/** A hook title as the renderer wrote it into a file name (a colon cannot be in one). */
const inFileName = (s) => s.replace(/\s*:\s*/g, " - ").replace(/\//g, "-");

/** Length, size and shape of an MP4, read from its own header (no ffprobe on this Mac). */
export function probeMp4(file) {
  const fd = fs.openSync(file, "r");
  try {
    const size = fs.fstatSync(fd).size;
    const head = Buffer.alloc(16);
    const box = (at) => {
      if (at + 8 > size) return null;
      fs.readSync(fd, head, 0, 16, at);
      let len = head.readUInt32BE(0);
      let header = 8;
      if (len === 1) {
        len = Number(head.readBigUInt64BE(8));
        header = 16;
      } else if (len === 0) len = size - at;
      return { type: head.toString("latin1", 4, 8), at, len, header };
    };
    let moov = null;
    let mdatAt = -1;
    for (let at = 0; at < size; ) {
      const b = box(at);
      if (!b || b.len < 8) break;
      if (b.type === "moov") moov = b;
      if (b.type === "mdat" && mdatAt < 0) mdatAt = b.at;
      at += b.len;
    }
    if (!moov) throw new Error(`${file}: no moov box`);
    const buf = Buffer.alloc(moov.len);
    fs.readSync(fd, buf, 0, moov.len, moov.at);
    const children = (from, to) => {
      const out = [];
      for (let p = from; p + 8 <= to; ) {
        const len = buf.readUInt32BE(p);
        if (len < 8) break;
        out.push({ type: buf.toString("latin1", p + 4, p + 8), from: p + 8, to: p + len });
        p += len;
      }
      return out;
    };
    const top = children(moov.header, moov.len);
    const mvhd = top.find((b) => b.type === "mvhd");
    const v = buf.readUInt8(mvhd.from);
    const timescale = buf.readUInt32BE(mvhd.from + (v === 1 ? 20 : 12));
    const duration = v === 1 ? Number(buf.readBigUInt64BE(mvhd.from + 24)) : buf.readUInt32BE(mvhd.from + 16);
    let width = 0;
    let height = 0;
    for (const trak of top.filter((b) => b.type === "trak")) {
      const tkhd = children(trak.from, trak.to).find((b) => b.type === "tkhd");
      if (!tkhd) continue;
      const w = buf.readUInt32BE(tkhd.to - 8) / 65536;
      const h = buf.readUInt32BE(tkhd.to - 4) / 65536;
      if (w && h) [width, height] = [Math.round(w), Math.round(h)];
    }
    return { seconds: Math.round(duration / timescale), width, height, size, faststart: mdatAt < 0 || moov.at < mdatAt };
  } finally {
    fs.closeSync(fd);
  }
}

/** Every line a Short speaks, in order. A Scripture block is its spoken lead, then the verse with its reference. */
function spokenLines(script, id) {
  const lines = [];
  for (const s of script.sections) {
    for (const b of s.blocks) {
      if (b.type === "say" || b.type === "verdict") lines.push({ text: b.text });
      else if (b.type === "scripture") {
        if (b.lead) lines.push({ text: b.lead });
        lines.push(b.ref ? { text: b.text, ref: b.ref } : { text: b.text });
      } else throw new Error(`${id}: a block of type "${b.type}" (scripts/lib/shorts-source.mjs does not know whether it is spoken)`);
    }
  }
  return lines;
}

/**
 * The Shorts in the folder: the twenty-five apologetics Shorts, then the Hard
 * Questions set. `skipped` names any script with a file missing; `held` the
 * ids refused.
 */
export function readShorts() {
  const shorts = [];
  const skipped = [];
  const held = [];
  const sets = [
    { dir: path.join(SRC, "apologetics-shorts"), scripts: path.join(SRC, "apologetics-shorts"), match: /^a\d\d\.json$/ },
    { dir: path.join(SRC, "hard-questions-6-months"), scripts: path.join(SRC, "hard-questions-6-months", "scripts"), match: /^[a-z0-9-]+__[a-z0-9-]+__\d+\.json$/ },
  ];
  for (const set of sets) {
    for (const name of fs.readdirSync(set.scripts).filter((f) => set.match.test(f)).sort()) {
      const id = name.replace(/\.json$/, "");
      if (isHeld(id)) {
        held.push(id);
        continue;
      }
      const script = JSON.parse(fs.readFileSync(path.join(set.scripts, name), "utf8"));
      const hook = inFileName(script.hookTitle);
      const video = [`${id} - ${hook} - tiktok.mp4`, `${id} - tiktok.mp4`].map((f) => path.join(set.dir, f)).find((f) => fs.existsSync(f));
      const cover = path.join(set.dir, `${id} - cover.jpg`);
      const captions = path.join(set.dir, `${id} - ${hook}.srt`);
      const missing = [!video && "the 720p video", !fs.existsSync(cover) && "the cover", !fs.existsSync(captions) && "the captions"].filter(Boolean);
      if (missing.length) {
        skipped.push(`${id}: no ${missing.join(", no ")}`);
        continue;
      }
      if (HELD_PAGES.includes(script.page)) throw new Error(`${id}: its page ${script.page} is held, but its id is not in HELD_PREFIXES`);
      shorts.push({ id, title: script.title, hookTitle: script.hookTitle, page: script.page, lines: spokenLines(script, id), video, cover, captions });
    }
  }
  return { shorts, skipped, held };
}

const slugOf = (s) =>
  s
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** What a remake's Script.md says its words were taken from. */
function sourceOf(note, folder) {
  const book = note.match(/from (?:Chapter [A-Z][a-z]+ of |his book)\*\s*(.+?)\*/);
  if (book) return { kind: "book", name: book[1].trim() };
  const named = note.match(/from the (essay|podcast|sermon) “([^”]+)”/);
  if (named) return { kind: named[1], name: named[2] };
  const post = note.match(/from James's Facebook post of ([A-Z][a-z]+ \d{1,2}, \d{4})/);
  if (post) return { kind: "post", name: post[1] };
  throw new Error(`${folder}: Script.md does not say where its words come from`);
}

/** Script.md as sections of spoken lines. Section titles show on screen and are not spoken. */
function remakeWords(md, folder) {
  const sections = [];
  let quote = null;
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    const head = line.match(/^## \d+\.\s+(.+)$/);
    if (head) {
      sections.push({ title: head[1], lines: [] });
      quote = null;
      continue;
    }
    if (!sections.length || !line) {
      if (!line) quote = null;
      continue;
    }
    const at = sections[sections.length - 1];
    if (line.startsWith(">")) {
      const text = line.replace(/^>\s?/, "");
      const ref = text.match(/^\*(.+)\*$/);
      if (ref && quote) quote.ref = ref[1];
      else if (quote) quote.text += ` ${text}`;
      else at.lines.push((quote = { text }));
      continue;
    }
    quote = null;
    at.lines.push({ text: line.replace(/\*\*/g, "") });
  }
  if (!sections.length || sections.some((s) => !s.lines.length)) throw new Error(`${folder}: Script.md has a section with no words`);
  return sections;
}

/** The remade films, in their folders' order. */
export function readRemakes() {
  const dir = path.join(SRC, "videos");
  const remakes = [];
  for (const folder of fs.readdirSync(dir).filter((f) => /^\d\d /.test(f)).sort()) {
    const full = path.join(dir, folder);
    const title = folder.replace(/^\d\d /, "").replace(/ \(Short\)$/, "");
    const video = fs.readdirSync(full).find((f) => f.endsWith(".mp4"));
    const md = path.join(full, "Script.md");
    if (!video || !fs.existsSync(md)) throw new Error(`${folder}: needs an MP4 and Script.md`);
    const text = fs.readFileSync(md, "utf8");
    const note = text.split(/^## /m)[0].replace(/\s+/g, " ");
    remakes.push({ n: folder.slice(0, 2), slug: slugOf(title), title, source: sourceOf(note, folder), sections: remakeWords(text, folder), video: path.join(full, video), captions: path.join(full, "Captions.srt") });
  }
  return remakes;
}
