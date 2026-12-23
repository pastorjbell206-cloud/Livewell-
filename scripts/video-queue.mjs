#!/usr/bin/env node
/**
 * The video queue: one JSON file per source essay in content/video-queue/,
 * holding its scripts, posts, approval and where each piece really went, and
 * calendar.json, the days. It publishes nothing. It makes the sheets a person
 * works from, with every link already tracked.
 *
 *   node scripts/video-queue.mjs --write    docs/growth/video/<slug>.md and calendar.md
 *   node scripts/video-queue.mjs --check    a content gate
 *
 * Status goes draft, approved, recorded, published. Only James moves a package
 * past draft (approval.by and approval.on); a package is published only when
 * `publications` holds the real address of what went out.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEssayShelf } from "./lib/shelf.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "content/video-queue");
const OUT = path.join(ROOT, "docs/growth/video");
const SITE = "https://readlivewell.com";
const STATUS = ["draft", "approved", "recorded", "published"];
const MEDIUM = { facebook: "social", instagram: "social", youtube: "video", tiktok: "video", substack: "email", podcast: "audio" };
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const packs = new Map(fs.readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "calendar.json").sort().map((f) => [f.slice(0, -5), read(path.join(DIR, f))]));
const days = read(path.join(DIR, "calendar.json")).days;
const shorts = read(path.join(ROOT, "client/src/data/shorts.json"));
const shortBy = new Map(shorts.shorts.map((s) => [s.id, s]));
const shelf = loadEssayShelf(ROOT);

export const link = (page, source, campaign) => `${SITE}${page}?utm_source=${source}&utm_medium=${MEDIUM[source]}&utm_campaign=${campaign}`;
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const mins = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const bad = [];
for (const [slug, p] of packs) {
  const say = (m) => bad.push(`${slug}: ${m}`);
  if (p.source.slug !== slug || !shelf.isPublic(slug)) say("its source is not a public essay of this name");
  if (!STATUS.includes(p.status)) say(`status ${p.status}`);
  if (p.status !== "draft" && !(p.approval.by && /^\d{4}-\d\d-\d\d$/.test(p.approval.on ?? ""))) say("past draft with no approval");
  if (p.status === "published" && !(p.publications ?? []).length) say("published with no address");
  for (const x of p.publications ?? []) if (!/^https:\/\//.test(x.url ?? "") || !MEDIUM[x.platform]) say("a publication with no real address");
  const mouth = [...p.long.script, ...p.shorts.flatMap((s) => [s.hook, s.script]), ...p.facebook, p.newsletter.subject, p.newsletter.body];
  const text = mouth.join("\n");
  if (/[—–!]/.test(text)) say("a dash or an exclamation point");
  for (const w of ["delve", "leverage", "unlock", "transformative", "navigate", "tapestry", "foster", "unpack", "landscape", "nuanced", "authentic", "journey", "holistic"]) if (new RegExp(`\\b${w}`, "i").test(text)) say(`"${w}"`);
  for (const s of [{ id: "long", seconds: p.long.seconds, script: p.long.script.join(" ") }, ...p.shorts]) {
    const rate = (words(s.script) / s.seconds) * 60;
    if (rate > 175 || rate < 95) say(`${s.id}: ${words(s.script)} words in ${s.seconds} seconds is ${Math.round(rate)} a minute`);
  }
  if (p.shorts.length < 5 || p.shorts.length > 7) say("five to seven clips");
  for (const s of p.shorts) if (!s.script.startsWith(s.hook.split(". ")[0].replace(/\.$/, "").split(",")[0].slice(0, 30))) say(`${s.id} does not open on its hook`);
}
for (const d of days) {
  const p = d.package ? packs.get(d.package) : null;
  if (d.package && !p) bad.push(`${d.on}: no package ${d.package}`);
  if (d.piece === "clip" && !p?.shorts.some((s) => s.id === d.id)) bad.push(`${d.on}: no clip ${d.id}`);
  if (d.piece === "short" && !shortBy.has(d.id)) bad.push(`${d.on}: no finished Short ${d.id}`);
  if (d.piece === "facebook" && !p?.facebook[d.n - 1]) bad.push(`${d.on}: no post ${d.n}`);
}

const table = (page, campaign) => Object.keys(MEDIUM).map((s) => `| ${s} | ${link(page, s, campaign)} |`).join("\n");
const sheet = (p) => `# ${p.source.title}

Made by \`scripts/video-queue.mjs\` from \`content/video-queue/${p.source.slug}.json\`. Change that file, not this one.

**Status:** ${p.status}. ${p.approval.by ? `Approved by ${p.approval.by} on ${p.approval.on}.` : "Not approved yet. Nothing here goes out until James says so."}
**For:** ${p.audience}
**From the essay:** ${SITE}${p.source.page}

${p.notes.map((n) => `- ${n}`).join("\n")}

## The film: ${p.long.title} (about ${mins(p.long.seconds)}, ${words(p.long.script.join(" "))} words)

${p.long.script.join("\n\n")}

## ${p.shorts.length} clips, upright, captions on

${p.shorts.map((s) => `### ${s.id}: ${s.hook}\n\nAbout ${s.seconds} seconds.\n\n${s.script}`).join("\n\n")}

## Facebook

Put the link in the first comment or at the end, from the table below.

${p.facebook.map((t, i) => `### Post ${i + 1}\n\n${t}`).join("\n\n")}

## Newsletter

**Subject:** ${p.newsletter.subject}

${p.newsletter.body}

## Podcast

**${p.podcast.title}.** ${p.podcast.notes}

## Links to use, so each channel can be counted

| Where | Link |
| --- | --- |
${table(p.source.page, p.long.campaign)}

## After it goes out

Write each real address into \`publications\` in the JSON file: \`{ "piece": "parents-1", "platform": "youtube", "url": "https://…", "on": "2027-01-06" }\`.
`;
const row = (d) => {
  const p = d.package ? packs.get(d.package) : null;
  const s = d.piece === "short" ? shortBy.get(d.id) : null;
  const day = new Date(`${d.on}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  const what = { long: `Film: ${p?.long.title}`, clip: `Clip: ${p?.shorts.find((x) => x.id === d.id)?.hook}`, facebook: `Post ${d.n}: ${p?.facebook[d.n - 1]?.split("\n")[0]}`, newsletter: `Newsletter: ${p?.newsletter.subject}`, short: `Finished Short: ${s?.title}` }[d.piece];
  const src = s ? `${shorts.host}/${d.id}.mp4` : `${d.package}.md`;
  return `| ${day} | ${what} | ${d.to.join(", ")} | ${s ? `[video file](${src})` : `[sheet](${src})`} | ${link(s ? s.page : p.source.page, d.to[0], s ? d.campaign : p.long.campaign)} |`;
};
const cal = `# Two weeks, day by day

Made by \`scripts/video-queue.mjs\` from \`content/video-queue/calendar.json\`. A proposal: nothing is scheduled anywhere, and nothing goes out until James approves it.

The link shown is for the first channel named; change \`utm_source\` for the others (the sheets list them all).

| Day | What | Where | File | Link |
| --- | --- | --- | --- | --- |
${days.map(row).join("\n")}
`;

if (bad.length) {
  console.error(`[video-queue] ${bad.length} to fix\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
const files = new Map([[path.join(OUT, "calendar.md"), cal], ...[...packs].map(([slug, p]) => [path.join(OUT, `${slug}.md`), sheet(p)])]);
if (process.argv.includes("--write")) {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [f, t] of files) fs.writeFileSync(f, t);
  console.log(`[video-queue] wrote ${files.size} sheets`);
} else {
  const stale = [...files].filter(([f, t]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== t).map(([f]) => path.relative(ROOT, f));
  if (stale.length) {
    console.error(`[video-queue] out of date (run node scripts/video-queue.mjs --write): ${stale.join(", ")}`);
    process.exit(1);
  }
  console.log(`[video-queue] ${packs.size} packages, ${days.length} pieces on the calendar`);
}
