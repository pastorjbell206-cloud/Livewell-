/**
 * Follow along with a film: which written line is being spoken now, and the
 * second each line starts, so a line under a film can be marked while it is
 * heard and pressed to play from there.
 *
 * Nothing is typed and nothing is timed by hand. The times are the film's own
 * captions file (client/public/captions/**.vtt, scripts/build-captions.mjs);
 * the lines are the words already under the film. A caption is a piece of a
 * line (a long line is cut into several captions), and a Short's or a remade
 * film's captions were written beside its video, so their spelling can differ
 * from the script by a mark or a word. The match is therefore by words, in
 * order: each caption is found in the lines' words at or after the place the
 * one before it ended. A caption that cannot be found marks nothing, and a
 * line no caption reaches (one only shown on screen, say) has no time and no
 * button.
 *
 * lib/followAlong.test.ts holds these rules, and holds every film's captions
 * to its words.
 */

export interface Cue {
  start: number;
  end: number;
  text: string;
}

const seconds = (stamp: string): number => {
  const parts = stamp.split(":").map(Number);
  return parts.reduce((n, p) => n * 60 + p, 0);
};

/** A WebVTT file's captions, in order. Anything that is not a caption is passed over. */
export function parseVtt(vtt: string): Cue[] {
  const cues: Cue[] = [];
  for (const block of vtt.replace(/\r/g, "").split(/\n{2,}/)) {
    const lines = block.split("\n");
    const at = lines.findIndex((l) => l.includes("-->"));
    if (at < 0) continue;
    const m = lines[at].match(/((?:\d+:)?\d\d:\d\d\.\d{3})\s*-->\s*((?:\d+:)?\d\d:\d\d\.\d{3})/);
    if (!m) continue;
    const text = lines
      .slice(at + 1)
      .join(" ")
      .replace(/<[^>]*>/g, "")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
    const start = seconds(m[1]);
    const end = seconds(m[2]);
    if (text && end > start) cues.push({ start, end, text });
  }
  return cues;
}

/** The words of a line or caption as they are compared: lower case, no marks. */
export function plainWords(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[‘’']/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** How far past the last match a caption is looked for, in words: room to step over lines that are shown, not spoken. */
const REACH = 120;

/**
 * Which line each caption belongs to: one line number per caption, or -1 for a
 * caption whose words are not in the lines. A caption that runs from the end
 * of one line into the next belongs to the line it starts in.
 */
export function matchCues(cues: Cue[], lines: string[]): number[] {
  const stream: { w: string; line: number }[] = [];
  lines.forEach((text, line) => {
    for (const w of plainWords(text)) stream.push({ w, line });
  });
  const out: number[] = [];
  let from = 0;
  for (const cue of cues) {
    const words = plainWords(cue.text);
    const n = words.length;
    // A caption of a word or two must match whole; a longer one may differ by a word in three.
    const need = n <= 3 ? n : Math.ceil(n * 0.67);
    let found = -1;
    if (n > 0) {
      const last = Math.min(from + REACH, stream.length - 1);
      for (let o = from; o <= last && found < 0; o++) {
        if (stream[o].w !== words[0] && n <= 3) continue;
        let same = 0;
        for (let i = 0; i < n && o + i < stream.length; i++) if (stream[o + i].w === words[i]) same++;
        if (same >= need) found = o;
      }
    }
    if (found < 0) {
      out.push(-1);
      continue;
    }
    out.push(stream[found].line);
    from = Math.min(found + n, stream.length);
  }
  // A caption that was not found, between two of the same line, is that line's.
  for (let i = 1; i < out.length - 1; i++) if (out[i] < 0 && out[i - 1] >= 0 && out[i - 1] === out[i + 1]) out[i] = out[i - 1];
  return out;
}

/** The second each line starts (its first caption), or null for a line no caption reaches. */
export function lineStarts(cues: Cue[], at: number[], count: number): (number | null)[] {
  const starts: (number | null)[] = Array.from({ length: count }, () => null);
  cues.forEach((c, i) => {
    const line = at[i];
    if (line >= 0 && line < count && starts[line] === null) starts[line] = c.start;
  });
  return starts;
}

/**
 * The line being spoken at `t` seconds: the line of the last caption that has
 * started, so a line stays marked through the pause after it. -1 before the
 * first word, and while a caption that matched nothing is up.
 */
export function lineAt(cues: Cue[], at: number[], t: number): number {
  let lo = 0;
  let hi = cues.length - 1;
  let hit = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (cues[mid].start <= t) {
      hit = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return hit < 0 ? -1 : at[hit];
}

/** The first words of a line, for a button's name: "Play from: In the beginning, God created…". */
export function firstWords(text: string, max = 8): string {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  return words.length <= max ? words.join(" ") : `${words.slice(0, max).join(" ").replace(/[,;:.]$/, "")}…`;
}

export interface FollowMap {
  cues: Cue[];
  at: number[];
  starts: (number | null)[];
}

/** Everything a transcript needs from a captions file and its lines. */
export function followMap(vtt: string, lines: string[]): FollowMap {
  const cues = parseVtt(vtt);
  const at = matchCues(cues, lines);
  return { cues, at, starts: lineStarts(cues, at, lines.length) };
}

/* ── The words as a plain text file ──────────────────────────────────── */

export interface WordsPart {
  /** A heading over these lines, where the film's words have parts. */
  title?: string;
  lines: { text: string; ref?: string }[];
}

/**
 * A film's words as plain text: its name, where it is, then every line as it
 * is written under the film, a verse with its reference. Nothing is added to
 * the words and none is left out.
 */
export function wordsAsText(title: string, address: string, parts: WordsPart[]): string {
  const body = parts
    .map((p) => [...(p.title ? [p.title.toUpperCase(), ""] : []), ...p.lines.map((l) => (l.ref ? `${l.text} (${l.ref})` : l.text))].join("\n\n").replace(/\n\n\n+/g, "\n\n"))
    .join("\n\n\n");
  return `${title}\n${address}\n\n\n${body}\n`;
}

/** A file name from a film's name: "can-you-trust-the-bible-words.txt". */
export function wordsFileName(title: string): string {
  const stem = title
    .toLowerCase()
    .replace(/[‘’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${stem || "film"}-words.txt`;
}
