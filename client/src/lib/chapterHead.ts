/**
 * A Study Bible chapter's search title and description, one rule for the
 * page (pages/StudyBible.tsx) and for its prerendered head
 * (scripts/prerender-heads.mjs), so the two agree.
 *
 * The title stays within what a search result shows (60 characters with
 * " | LiveWell"): "John 3 Study Notes: <the chapter's title>" when it fits, else
 * "John 3: <title>", else the title cut back to its last whole phrase
 * (at a comma), else "John 3 Study Notes". The description is the chapter's
 * summary in whole sentences when the first of them fits in 155 characters;
 * when it does not, it is written to length from what the page holds: the
 * chapter's title, then its study notes, cross-references and the original
 * language. Nothing is cut mid-sentence and nothing ends in an ellipsis.
 */
const MAX_TITLE = 60;
const SUFFIX = " | LiveWell";
const MAX_DESCRIPTION = 155;
const SHORT_DESCRIPTION = 70;

const fits = (t: string) => t.length + SUFFIX.length <= MAX_TITLE;

export function chapterSearchTitle(name: string, chapter: number | string, title: string | null | undefined): string {
  const ref = `${name} ${chapter}`;
  if (!title) return `${ref} Study Notes, Hebrew and Greek`.length + SUFFIX.length <= MAX_TITLE ? `${ref} Study Notes, Hebrew and Greek` : `${ref} Study Notes`;
  const t = title.trim();
  if (fits(`${ref} Study Notes: ${t}`)) return `${ref} Study Notes: ${t}`;
  if (fits(`${ref}: ${t}`)) return `${ref}: ${t}`;
  const parts = t.split(", ");
  for (let n = parts.length - 1; n >= 1; n--) {
    const cut = parts.slice(0, n).join(", ").replace(/,?\s+(and|or)$/i, "");
    if (fits(`${ref}: ${cut}`)) return `${ref}: ${cut}`;
  }
  return `${ref} Study Notes`;
}

/** The summary's whole sentences that fit, or null when even the first does not. */
function wholeSentences(text: string): string | null {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= MAX_DESCRIPTION) return t;
  const sentences = t.match(/[^.?!]+[.?!]+["'”’)]*(?=\s|$)/g) ?? [];
  let out = "";
  for (const s of sentences) {
    const next = `${out} ${s.trim()}`.trim();
    if (next.length > MAX_DESCRIPTION) break;
    out = next;
  }
  return out ? out : null;
}

export function chapterSearchDescription(
  name: string,
  chapter: number | string,
  note: { title?: string; summary?: string } | null | undefined,
  language: "Hebrew" | "Greek",
): string {
  const tools = `study notes, cross-references, and the ${language} beneath every word.`;
  if (!note?.summary) return `${name} ${chapter} with ${tools}`;
  const whole = wholeSentences(note.summary);
  if (whole) {
    // A summary that opens on one short sentence ("At last God speaks.") says
    // little in a search result, so what the page holds follows it.
    const longer = `${whole} ${name} ${chapter} with ${tools}`;
    return whole.length < SHORT_DESCRIPTION && longer.length <= MAX_DESCRIPTION ? longer : whole;
  }
  const written = note.title ? `${name} ${chapter}, ${note.title}: ${tools}` : `${name} ${chapter} with ${tools}`;
  return written.length <= MAX_DESCRIPTION ? written : `${name} ${chapter} with ${tools}`;
}
