/**
 * captions.mjs: WebVTT captions for the site's hosted videos, made from data
 * that already exists. No word is written here.
 *
 *   a narrated film   film/<slug>/timeline.json: each spoken line with the
 *                     second it starts and ends in the recorded voice
 *   a Short, a remade film   the .srt its maker wrote beside the video
 *
 * A film's line can run to two or three sentences, too much for one caption
 * on a phone, so a long line is shown as several captions: cut at the end of
 * a sentence, then at a comma, then between words, each given its share of
 * the line's time by its length. The words and their order never change, so
 * a verse reads exactly as the film speaks it.
 *
 * scripts/build-captions.mjs writes the files; client/src/lib/captions.test.ts
 * holds these rules.
 */

/** The most a caption holds: two lines of about forty-two characters. */
export const MAX_CHARS = 84;

/** "00:01:02.345" */
export function stamp(seconds) {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
}

/** Cut `text` in two near its middle: after a clause mark if one sits in the middle two fifths, else between the two middle words. */
function halve(text) {
  const mid = text.length / 2;
  let word = -1;
  let clause = -1;
  for (let i = 1; i < text.length - 1; i++) {
    // never between a book and its chapter ("John" / "3:16"), or a number and what it counts
    if (text[i] !== " " || /\d/.test(text[i + 1])) continue;
    if (word < 0 || Math.abs(i - mid) < Math.abs(word - mid)) word = i;
    const marked = /[,;:][”"’')]?$/.test(text.slice(0, i));
    if (marked && Math.abs(i - mid) <= text.length / 5 && (clause < 0 || Math.abs(i - mid) < Math.abs(clause - mid))) clause = i;
  }
  const at = clause >= 0 ? clause : word;
  return at < 0 ? [text] : [text.slice(0, at), text.slice(at + 1)];
}

/** One spoken line as caption-sized pieces, in order, every word kept. */
export function pieces(text, max = MAX_CHARS) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return [clean];
  // sentences first: a full stop, question mark or closing quote after one, then a space and a capital or a quote
  const sentences = clean.split(/(?<=[.?!][”"’']?) (?=[A-Z“"‘'(])/);
  const out = [];
  const fit = (t) => {
    if (t.length <= max) return out.push(t);
    const [a, b] = halve(t);
    if (!b) return out.push(a);
    fit(a);
    fit(b);
  };
  // short neighbours share a caption when they fit together
  let held = "";
  for (const s of sentences) {
    if (held && `${held} ${s}`.length <= max) held = `${held} ${s}`;
    else {
      if (held) fit(held);
      held = s;
    }
  }
  if (held) fit(held);
  return out;
}

/** A narrated film's captions from its timeline: [{ start, end, text }]. */
export function cuesFromTimeline(timeline) {
  const cues = [];
  for (const ch of timeline.chapters) {
    for (const line of ch.lines ?? []) {
      const parts = pieces(line.text);
      const total = parts.reduce((n, p) => n + p.length, 0);
      let at = line.start;
      parts.forEach((text, i) => {
        const end = i === parts.length - 1 ? line.end : at + ((line.end - line.start) * text.length) / total;
        cues.push({ start: at, end, text });
        at = end;
      });
    }
  }
  return tidy(cues);
}

/** Captions from an .srt file's text. */
export function cuesFromSrt(srt) {
  const cues = [];
  for (const block of srt.replace(/\r/g, "").replace(/^﻿/, "").split(/\n{2,}/)) {
    const lines = block.split("\n").filter((l) => l.trim() !== "");
    const at = lines.findIndex((l) => l.includes("-->"));
    if (at < 0) continue;
    const m = lines[at].match(/(\d+):(\d\d):(\d\d)[,.](\d{1,3})\s*-->\s*(\d+):(\d\d):(\d\d)[,.](\d{1,3})/);
    if (!m) throw new Error(`not a caption time: ${lines[at]}`);
    const sec = (h, mi, s, ms) => Number(h) * 3600 + Number(mi) * 60 + Number(s) + Number(ms.padEnd(3, "0")) / 1000;
    const text = lines.slice(at + 1).map((l) => l.trim()).join("\n");
    if (text) cues.push({ start: sec(m[1], m[2], m[3], m[4]), end: sec(m[5], m[6], m[7], m[8]), text });
  }
  return tidy(cues);
}

/** In order, none overlapping the next (an earlier caption gives way), none empty or backwards. */
function tidy(cues) {
  const out = cues.filter((c) => c.text.trim()).sort((a, b) => a.start - b.start);
  for (let i = 0; i < out.length - 1; i++) if (out[i].end > out[i + 1].start) out[i].end = out[i + 1].start;
  return out.filter((c) => c.end > c.start);
}

const escape = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The file. */
export function toVtt(cues) {
  return `WEBVTT\n\n${cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${escape(c.text)}`).join("\n\n")}\n`;
}

/** What is wrong with a WebVTT file's text, as a list (empty when it is sound). */
export function vttProblems(vtt) {
  const bad = [];
  if (!vtt.startsWith("WEBVTT\n\n")) bad.push("does not begin with the WEBVTT header and a blank line");
  const blocks = vtt.replace(/^WEBVTT\n\n/, "").trimEnd().split(/\n{2,}/);
  if (!blocks.length || !blocks[0]) bad.push("has no captions");
  let prevEnd = 0;
  blocks.forEach((b, i) => {
    const lines = b.split("\n");
    const t = lines.findIndex((l) => l.includes("-->"));
    const m = t >= 0 && lines[t].match(/^(\d\d):(\d\d):(\d\d)\.(\d\d\d) --> (\d\d):(\d\d):(\d\d)\.(\d\d\d)$/);
    if (!m) return bad.push(`caption ${i + 1}: its time line is not hh:mm:ss.mmm --> hh:mm:ss.mmm`);
    const sec = (h, mi, s, ms) => Number(h) * 3600 + Number(mi) * 60 + Number(s) + Number(ms) / 1000;
    const start = sec(m[1], m[2], m[3], m[4]);
    const end = sec(m[5], m[6], m[7], m[8]);
    if (end <= start) bad.push(`caption ${i + 1}: ends before it starts`);
    if (start < prevEnd - 0.0005) bad.push(`caption ${i + 1}: overlaps the one before`);
    prevEnd = end;
    const text = lines.slice(t + 1).join("\n");
    if (!text.trim()) bad.push(`caption ${i + 1}: no words`);
    if (text.includes("-->")) bad.push(`caption ${i + 1}: its words hold an arrow`);
    if (/<|&(?!amp;|lt;|gt;)/.test(text)) bad.push(`caption ${i + 1}: an unescaped < or &`);
  });
  return bad;
}

/** A WebVTT file's words back as plain text, for checking that nothing was lost. */
export function vttWords(vtt) {
  return vtt
    .replace(/^WEBVTT\n\n/, "")
    .trimEnd()
    .split(/\n{2,}/)
    .map((b) => b.split("\n").filter((l) => !l.includes("-->") && !/^\d+$/.test(l)).join(" "))
    .join(" ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
