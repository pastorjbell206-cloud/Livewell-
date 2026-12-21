#!/usr/bin/env node
/**
 * build-llms-full.mjs
 *
 * Generates client/public/llms-full.txt: a complete, AI-readable index of the
 * whole library, in the llms.txt markdown convention that answer engines
 * (ChatGPT, Perplexity, Claude, Gemini) look for. The short curated llms.txt is
 * the front door; this is the full map, so a model that wants to know what the
 * site covers can read titles, URLs, and one-line summaries for everything in a
 * single fetch.
 *
 * Deterministic and dependency-free: reads the committed content manifests and
 * the essay shelf. No database needed. Fails soft per source.
 *
 *   node scripts/build-llms-full.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEssayShelf } from "./lib/shelf.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE = "https://www.livewellbyjamesbell.co";
const OUT = path.join(ROOT, "client/public/llms-full.txt");

function readJson(rel) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
  } catch {
    return null;
  }
}

/**
 * Collapse whitespace and clip a summary to one clean line. An em-dash becomes
 * a comma (the house rule in scripts/purge-emdashes.mjs): this file is held to
 * zero em-dashes by validate-no-emdash.mjs.
 */
function oneLine(s, max = 200) {
  const t = String(s ?? "").replace(/ *\u2014 */g, ", ").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : t;
}

function entryLine(title, url, summary) {
  const t = oneLine(title, 140);
  const s = summary ? `: ${oneLine(summary)}` : "";
  return `- [${t}](${url})${s}`;
}

// Each section: how to read its manifest and where each item lives.
const SECTIONS = [
  {
    heading: "Books",
    intro: "Three books by James C. Bell, from LiveWell Press. None is on Amazon yet. Each page says coming soon.",
    build() {
      const src = fs.readFileSync(path.join(ROOT, "client/src/lib/bookShelf.ts"), "utf8");
      const blocks = [...src.matchAll(/href: "(\/books\/[^"]+)"[\s\S]*?title: "([^"]+)"[\s\S]*?sub: "([^"]+)"[\s\S]*?blurb:\s*\n?\s*"([^"]+)"/g)];
      return blocks.map((m) => entryLine(m[2], `${SITE}${m[1]}`, m[3]));
    },
  },
  {
    heading: "Essays",
    intro: "The essays on the public shelf, in the order the site shelves them: the church after Christendom, faith and power, the long history of the faith, and reading the Bible in its world.",
    build() {
      // Only the public shelf (client/src/lib/shelf.json): retired essays are
      // noindex on the site and stay out of this index too. Titles and lines
      // come from the shelf or a rewrite, never from the static seed, which
      // still carries an AI draft under one of the shelf's slugs.
      const shelf = loadEssayShelf(ROOT);
      return shelf.liveEssays().map((e) => {
        const rewrite = shelf.overrideRecords.get(e.slug);
        return entryLine(rewrite?.title || e.title, `${SITE}/writing/${e.slug}`, rewrite ? rewrite.excerpt : e.blurb || "");
      });
    },
  },
  {
    heading: "Christ and the Nation",
    intro: "The platform's political theology: the church and power, Christian nationalism and its progressive mirror, and the flagship on the state of the American church. The most careful, least tribal treatment on the site, criticizing right and left with the same instrument.",
    build() {
      const dir = path.join(ROOT, "client/public/nation");
      const SPECIAL = new Set(["scorecard.json", "policy.json", "index.json"]);
      let files;
      try {
        files = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && !SPECIAL.has(f));
      } catch {
        return [];
      }
      const FLAGSHIP = "state-of-the-american-church.json";
      files.sort((a, b) => (a === FLAGSHIP ? -1 : b === FLAGSHIP ? 1 : a.localeCompare(b)));
      return files
        .map((f) => {
          const e = readJson(`client/public/nation/${f}`);
          if (!e || !e.title) return null;
          return entryLine(e.title, `${SITE}/nation/${f.replace(/\.json$/, "")}`, e.subtitle);
        })
        .filter(Boolean);
    },
  },
  { heading: "The Integrated Life", intro: "One undivided life before God: the inner life, the body, the home, work and money.", file: "client/public/life/domains-index.json", key: "domains", route: "/life/", desc: ["blurb", "pillar"] },
  { heading: "How-To Guides", intro: "Practical, honest guides for the ordinary work of following Jesus.", file: "client/public/howtos/index.json", key: "articles", route: "/how-tos/", desc: ["excerpt"] },
  { heading: "Study Guides", intro: "Session-by-session guides for individuals and small groups.", file: "client/public/studyguides/index.json", key: "guides", route: "/studyguides/", desc: ["blurb", "eyebrow"] },
  { heading: "Reading Scripture in Context", intro: "How to read the Bible in its historical and literary world.", file: "client/public/context/guides-index.json", key: "guides", route: "/resources/context/", desc: ["blurb"] },
  { heading: "Church History", intro: "The councils, the creeds, the schisms, and the people who carried the faith.", file: "client/public/history/essays-index.json", key: "essays", route: "/theology/history/", desc: ["blurb", "era"] },
  { heading: "Creeds & Confessions", intro: "The texts the church has confessed in every age, with plain-language notes.", file: "client/public/creeds/documents-index.json", key: "documents", route: "/resources/creeds/", desc: ["blurb"] },
];

function pickDesc(item, keys) {
  for (const k of keys || []) if (typeof item[k] === "string" && item[k].trim()) return item[k];
  return item.blurb || item.subtitle || item.summary || "";
}

let out = `# LiveWell by James Bell: Full Content Index

> The complete, machine-readable index of LiveWell by James Bell
> (${SITE}). The short summary lives at ${SITE}/llms.txt; this file lists every
> essay, book, guide, and reference entry with its URL and a one-line summary,
> so answer engines can find and cite the right piece. LiveWell connects the
> depth of theology to the weight of everyday life, written for skeptics,
> doubting Christians, pastors, and people seeking to live well.

## About the author

James Bell is a pastor and a writer. He writes on LiveWell for skeptics, Christians, pastors, and people seeking to live well. His books are Blind Spots (${SITE}/books/blind-spots), A Higher Allegiance (${SITE}/books/a-higher-allegiance), and Why Believe? (${SITE}/books/why-believe). He also writes on Substack (https://substack.com/@jamesbell333289) and publishes films on YouTube (https://www.youtube.com/@livewellbyjamesbell). His own page is ${SITE}/about.

## How to cite

Cite as: James Bell, '<title>', LiveWell, <date>, <url>.

`;

let total = 0;
for (const sec of SECTIONS) {
  let lines = [];
  if (sec.build) {
    lines = sec.build();
  } else {
    const data = readJson(sec.file);
    const items = data?.[sec.key];
    if (Array.isArray(items)) {
      lines = items
        .filter((e) => e && e.slug && e.title)
        .map((e) => entryLine(e.title, `${SITE}${sec.route}${e.slug}`, pickDesc(e, sec.desc)));
    }
  }
  if (!lines.length) continue;
  total += lines.length;
  out += `## ${sec.heading}\n\n${sec.intro ? sec.intro + "\n\n" : ""}${lines.join("\n")}\n\n`;
}

out += `## Contact\n\nPastorjbell206@gmail.com\n`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, out);
console.log(`[llms-full] wrote ${OUT} — ${total} entries, ${(out.length / 1024).toFixed(1)} KB`);
