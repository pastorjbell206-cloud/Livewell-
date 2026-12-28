#!/usr/bin/env node
/**
 * prerender-heads.mjs
 *
 * After `vite build`, write per-route HTML files into dist/public/<route>/
 * with the SPA shell's head tags rewritten to reflect the actual route.
 *
 * Why this exists: a Vite SPA without SSR ships the same index.html for every
 * route. Social scrapers (X, Facebook, Slack, iMessage), most RSS readers,
 * and a non-trivial slice of Google's discovery surface read the raw head and
 * never execute JS — so every URL unfurls identically.
 *
 * This script only rewrites the head. The body remains the SPA shell, which
 * hydrates and renders the real content client-side. Scrapers get the
 * per-route title, description, canonical, OG, Twitter, and JSON-LD;
 * humans get the same SPA experience as before.
 *
 * Falls back to a static set of nav pages if DATABASE_URL is missing.
 */
import mysql from "mysql2/promise";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { buildSync } from "esbuild";
import { essayDate, loadEssayShelf, loadTakenDown, RETIRED_SENTENCE, PENDING_SENTENCE } from "./lib/shelf.mjs";
import { loadQuestions } from "./lib/questions.mjs";
import { SUPPORT_HEAD, givingOpen, supportNoindex, writeBuiltLlms } from "./lib/giving.mjs";
import { slotData, slotScript, withSlotScript } from "./lib/home-tonight-slot.mjs";
import { renderedBodies } from "./lib/prerender-ssr.mjs";
import { bylineHtml, inline } from "./lib/prerender-inline.mjs";
import { relatedHtml } from "./lib/essay-related.mjs";
import { installLibraries } from "./lib/prerender-libraries.mjs";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(REPO_ROOT, "dist/public");
const SITE_URL = "https://readlivewell.com";
const SITE_NAME = "LiveWell";
// The short ending every search title carries (SEOMeta.tsx has the same).
const TITLE_SUFFIX = "LiveWell";
const AUTHOR_NAME = "James Bell";
// Search-engine ownership verification. Set these in the Vercel build env
// (VITE_ prefix so they travel with the rest of the build config). Each is the
// bare token Search Console / Bing hands you for the "HTML tag" method; when
// empty the meta tag is simply omitted. See docs/SEO-LAUNCH.md.
const GOOGLE_VERIFICATION =
  process.env.VITE_GOOGLE_SITE_VERIFICATION || process.env.GOOGLE_SITE_VERIFICATION || "";
const BING_VERIFICATION =
  process.env.VITE_BING_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION || "";
// Branded default card rendered by the dynamic OG Edge function (api/og.tsx).
// There is no static og-default.png in the repo; this endpoint always renders.
const OG_DEFAULT = ogImageUrl("LiveWell", "Theology for everyday life");
// Search titles that differ from a page's own headline (the question or the
// essay title stays as the H1). The pages read the same file.
const SEARCH_TITLES = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "client/src/lib/searchTitles.json"), "utf8"));
const FALLBACK_DESC =
  "Study the Bible, church history, family devotions, and honest answers to hard questions, by James Bell.";
const PERSON_ID = `${SITE_URL}/about#james-bell`;
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

const STATIC_PAGES = [
  {
    path: "",
    title: "LiveWell: Know What You Believe, and Why | James Bell",
    // The same description the home page's SEOMeta declares.
    description: positioningString("META_DESCRIPTION") || FALLBACK_DESC,
    type: "website",
    schemas: [orgSchema(), webSiteSchema(), personSchema()],
  },
  {
    path: "/about",
    title: "About James Bell: Pastor, Writer | LiveWell",
    description: "Who James Bell is and why he writes: his story in his own words, the church he pastors, and how to reach him.",
    type: "profile",
    // Its own share card, so a link to About unfurls as About (lazy: ogImageUrl is declared below).
    get image() { return ogImageUrl("About James Bell", "LiveWell"); },
    schemas: [personSchema()],
  },
  {
    path: "/writing",
    title: "Essays by James Bell | LiveWell",
    description: "A short shelf of essays by James Bell on the church after Christendom, the long history of the faith, and reading the Bible in its world.",
    type: "website",
    get image() { return ogImageUrl("Essays by James Bell", "LiveWell"); },
  },
  {
    path: "/books",
    title: "Books by James Bell | LiveWell Publishing",
    description: "Ebooks by James Bell you can buy and read today, on hard questions, parenting and leading a church, and four new books coming to Amazon.",
    type: "website",
    get image() { return ogImageUrl("Books by James Bell", "LiveWell Publishing"); },
  },
  {
    path: "/books/reviews",
    title: "Theological Book Reviews | LiveWell",
    description: "Critical reviews by James C. Bell. Each book is stated at its strongest, then weighed.",
    type: "website",
    get image() { return ogImageUrl("Theological Book Reviews", "LiveWell Publishing"); },
  },
  {
    path: "/connect",
    title: "Find James Bell: Substack, Facebook and Contact | LiveWell",
    description: "Everything James Bell does, on one page: LiveWell, ENDS, his Substack, his Facebook, his books, speaking, and contact.",
    type: "website",
    // Its own share card: the address James puts in his Facebook and Substack profiles.
    get image() { return ogImageUrl("Find James Bell", "LiveWell"); },
  },
  {
    path: "/tools",
    title: "Free Bible Study, Prayer, and Family Tools",
    description: "Free tools for Bible study, prayer, marriage, and family life: a verse finder, written prayers, a family devotion builder, and self-checks.",
    type: "website",
  },
  {
    path: "/skeptic-track",
    title: "For Skeptics: Start Here",
    description: "Seven essays in argument order. Written for skeptics first by a pastor. No conversion bait.",
    type: "website",
  },
  {
    path: "/nation",
    title: "The Bible and American Politics",
    description: "Was America founded as a Christian nation? How close is each party to the Bible? What would a biblical government mean? An even-handed look.",
    type: "website",
  },
  {
    path: "/diagnostic",
    title: "Where Are You With God? A Short Self-Check",
    description: "Eight questions in four areas, for reflection, not a test: how you treat people, handle doubt, work and rest, and pray. Your answers stay on your device.",
    type: "website",
  },
  // ── Shared-component routes (NationEssay slug=…, Prophetic* config=…,
  // FormationGuides, WholeBibleSermons). Their SEOMeta is computed from props
  // or fetched JSON, so the route-table extraction below cannot read it; the
  // copy here mirrors each page's actual title/subtitle content.
  {
    path: "/disruption/consistency",
    title: "Do You Hold Your Own Side to the Same Standard?",
    description: "A self-check on whether you defend truth selectively, with one standard for your side and another for your opponents. A mirror, not a weapon.",
    type: "website",
  },
  {
    path: "/justice/witnesses",
    title: "Christians Who Fought Injustice, and What It Cost",
    description: "The people who did justice at real cost, across the church's history. Hopeful, concrete, and honest about their flaws.",
    type: "website",
  },
  {
    path: "/disruption/witnesses",
    title: "Christians Who Told the Church the Truth",
    description: "The people who told the church a costly truth, across its history. Hopeful, concrete, and honest about their flaws.",
    type: "website",
  },
  {
    path: "/nation/state-of-the-american-church",
    title: "The State of the American Church",
    description: "Captive, and not finished. The two captivities, right and left, that keep trading a crucified God for what can be weaponized, and the older faith beneath both.",
    type: "website",
  },
  {
    path: "/nation/christian-nation",
    title: "Was America Founded as a Christian Nation?",
    description: "The strongest case for yes, the strongest case for no, the Baptists who built the wall of separation, and the deeper question both sides forget to ask.",
    type: "website",
  },
  {
    path: "/nation/theocracy",
    title: "What an Old Testament Theocracy Actually Was",
    description: "A covenant, not a constitution: a people God ruled directly, the prophets as the check on kings, and why no one can rebuild ancient Israel's arrangement.",
    type: "website",
  },
  {
    path: "/nation/empire",
    title: "The Danger of Empire",
    description: "From Babel to Babylon to Rome, every kingdom that asks you to kneel is asking for something that was never theirs. What empire always wants of the church.",
    type: "website",
  },
  {
    path: "/nation/which-party",
    title: "Which Party Fits the Bible More?",
    description: "A straight answer to a loaded question: where the right sits nearer the Bible, where the left does, why neither party fits, and the test it sets for you.",
    type: "website",
  },
  {
    path: "/nation/render",
    title: "Render to Caesar: What a Christian Owes the State",
    description: "The coin, the image, and dual citizenship: what a Christian owes the state, what a Christian owes God, and the difference that orders a whole life ahead.",
    type: "website",
  },
  {
    path: "/nation/christian-nationalism",
    title: "What Christian Nationalism Actually Is",
    description: "A definition built on the research, the spectrum instead of the cartoon, where sincere belief turns into idolatry, and the same idol across the aisle.",
    type: "website",
  },
  {
    path: "/nation/nationalism-history",
    title: "How We Got Here: A History of Christian Nationalism in America",
    description: "From a Puritan sermon to a modern rallying cry: how the faith kept getting recruited to bless the nation, and what finally tells worship from idolatry.",
    type: "website",
  },
  {
    path: "/nation/power-and-church",
    title: "When Power Takes the Church: What History Keeps Showing Us",
    description: "From Constantine to apartheid, the recurring bargain in which the church trades its independent voice for a place beside power, and the few who refused.",
    type: "website",
  },
  {
    path: "/nation/progressive-captivity",
    title: "The Other Captivity: When the Faith Dissolves Into a Cause",
    description: "The right makes Christianity the conservative platform at prayer. The left makes it the progressive one. By opposite doors, both hand over the same thing.",
    type: "website",
  },
  {
    path: "/nation/compassion-and-coercion",
    title: "When Compassion Hardens Into Coercion",
    description: "A real virtue turns dangerous when it fuses with power to compel: the mirror the left holds up to the right's will to power, taken with equal seriousness.",
    type: "website",
  },
];

// Dynamic per-essay Open Graph card via the /api/og Edge function (api/og.tsx).
// Mirrors client/src/lib/site.ts → ogImageUrl so essays without a coverImage
// still get a unique branded social card instead of a missing static image.
function ogImageUrl(title, pillar) {
  const params = new URLSearchParams({ title });
  if (pillar) params.set("pillar", pillar);
  return `${SITE_URL}/api/og?${params.toString()}`;
}

/** The slugs on the /books shelf (client/src/lib/bookShelf.ts). */
const SHELF_BOOK_SLUGS = new Set(["a-higher-allegiance", "blind-spots", "why-believe"]);

/**
 * The live outside channels (client/src/lib/channels.ts, SAME_AS), read as text
 * so the static head names the same profiles as the page's own schema.
 */
function channelUrls(owner) {
  const src = fs.readFileSync(path.join(REPO_ROOT, "client/src/lib/channels.ts"), "utf8");
  const out = [];
  for (const block of src.split(/\{\s*\n\s*id:/).slice(1)) {
    const url = (block.match(/url: "(https:\/\/[^"]+)"/) || [])[1];
    const live = /live: true/.test(block);
    const own = (block.match(/owner: "(person|org)"/) || [])[1];
    if (url && live && (!owner || own === owner)) out.push(url);
  }
  return out;
}

// The same Person the About page gives (pages/About.tsx): his page is /about.
function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: AUTHOR_NAME,
    url: `${SITE_URL}/about`,
    image: `${SITE_URL}/images/james-bell-portrait.jpg`,
    jobTitle: "Pastor and writer",
    description: "James Bell is a pastor and a writer.",
    knowsAbout: ["Christian theology", "Church history", "Secularization", "Christian nationalism", "Biblical interpretation", "Pastoral ministry", "Covocational ministry"],
    sameAs: channelUrls("person"),
    mainEntityOfPage: `${SITE_URL}/about`,
  };
}

function orgSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: "LiveWell Publishing & Media",
    alternateName: SITE_NAME,
    url: SITE_URL,
    description: "Connecting the depth of theology to the weight of everyday life.",
    logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-512.png`, width: 512, height: 512 },
    founder: { "@id": PERSON_ID },
    sameAs: channelUrls("org"),
  };
}

function webSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    name: SITE_NAME,
    url: SITE_URL,
    description: FALLBACK_DESC,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

function firstSentences(text, n = 3) {
  return String(text ?? "").trim().split(/(?<=[.!?])\s+/).filter(Boolean).slice(0, n).join(" ");
}

function keyQuestionsHtml(note, chapterLabel) {
  const items = [];
  if (note?.teach?.big) items.push({ q: `What does ${chapterLabel} teach?`, a: note.teach.big });
  const hard = note?.hard == null ? [] : Array.isArray(note.hard) ? note.hard : [note.hard];
  for (const h of hard) {
    if (items.length >= 5) break;
    if (h?.q && h?.a) items.push({ q: h.q, a: firstSentences(h.a, 3) });
  }
  if (!items.length) return "";
  return `<section><h2>Key questions in ${escapeHtml(chapterLabel)}</h2>\n${items.slice(0, 5).map((item) => `<h3>${escapeHtml(item.q)}</h3>\n<p>${escapeHtml(item.a)}</p>`).join("\n")}\n</section>`;
}

function learningResourceSchema(name, url, about) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name,
    url,
    about,
    isPartOf: { "@type": "CreativeWork", name: "The Study Bible", url: `${SITE_URL}/study/bible` },
    learningResourceType: "Study notes",
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
  };
}

// Strip common Markdown syntax to plain text so the JSON-LD articleBody is
// readable prose for non-JS / AI crawlers. Best-effort; not a full parser.
function markdownToPlainText(md) {
  return String(md ?? "")
    .replace(/```[\s\S]*?```/g, " ")          // fenced code blocks
    .replace(/`([^`]+)`/g, "$1")               // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")     // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")   // links → text
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")         // ATX headings
    .replace(/^\s{0,3}>\s?/gm, "")              // blockquotes
    .replace(/^\s{0,3}[-*+]\s+/gm, "")          // bullet markers
    .replace(/^\s{0,3}\d+\.\s+/gm, "")          // ordered markers
    .replace(/(\*\*|__)(.*?)\1/g, "$2")         // bold
    .replace(/(\*|_)(.*?)\1/g, "$2")            // italic
    .replace(/~~(.*?)~~/g, "$1")                // strikethrough
    .replace(/^\s{0,3}([-*_])\s*(\1\s*){2,}$/gm, " ") // hr
    .replace(/\s+/g, " ")
    .trim();
}

function countWords(text) {
  const t = String(text ?? "").trim();
  return t ? t.split(/\s+/).length : 0;
}

// ── Crawlable body content ────────────────────────────────────────────────
// The SPA ships an empty <div id="root">; Google can render the JS, but for a
// new site it does so slowly and shallowly. Injecting the real prose into the
// initial HTML gets every essay indexed at full depth, and gives no-JS and AI
// crawlers the actual text. The client mounts with createRoot (a fresh render,
// not hydration), so React clears #root on mount — the injected content is
// crawler-only and never double-renders for humans.

/** Light, safe Markdown → HTML: headings, paragraphs, blockquotes, emphasis.
 *  Links collapse to their text. Everything is escaped first, so no raw HTML
 *  from content can inject into the page. */
function mdToHtml(md) {
  const src = String(md ?? "").replace(/\r\n/g, "\n").trim();
  if (!src) return "";
  const blocks = src.split(/\n{2,}/);
  const out = [];
  for (let raw of blocks) {
    let b = raw.trim();
    if (!b) continue;
    // strip image syntax before escaping
    b = b.replace(/!\[[^\]]*\]\([^)]*\)/g, "");
    const heading = b.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = Math.min(heading[1].length + 1, 6); // h1 reserved for the title
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }
    if (/^\s{0,3}>\s?/.test(b)) {
      const quote = b.replace(/^\s{0,3}>\s?/gm, "").trim();
      out.push(`<blockquote>${inline(quote)}</blockquote>`);
      continue;
    }
    if (/^\s{0,3}([-*_])\s*(\1\s*){2,}$/.test(b)) continue; // hr
    out.push(`<p>${inline(b.replace(/\n/g, " "))}</p>`);
  }
  return out.join("\n");
}

/** The hubs a crawler can follow from every prerendered page. */
const SHELL_FOOTER = `
<nav class="lw-shell-foot" aria-label="Sections">
  <a href="/study">Bible</a> <a href="/theology/history">Church history</a>
  <a href="/questions">Questions</a> <a href="/answers">Answers</a> <a href="/help">Find Help</a>
  <a href="/wisdom">Wisdom</a> <a href="/how-tos">How-tos</a> <a href="/plans">Plans</a>
  <a href="/life">Life</a> <a href="/family">Family</a> <a href="/topics">Topics</a>
  <a href="/academy">Academy</a> <a href="/downloads">Downloads</a> <a href="/books">Books</a>
  <a href="/about">About</a> <a href="/contact">Contact</a> <a href="/connect">Find James</a> <a href="/privacy">Privacy</a>
</nav>`;

/** Recursively collect prose from an arbitrary content-JSON object, in order.
 *  Handles the varied library shapes (single `body`, `sections[].body`,
 *  `chapters[].body`, etc.) without per-type logic. Returns Markdown-ish text. */
function extractReadableText(obj, acc = [], depth = 0) {
  if (depth > 6 || acc.join(" ").length > 60000) return acc;
  if (typeof obj === "string") {
    const s = obj.trim();
    if (s.length > 40 && /\s/.test(s)) acc.push(s);
    return acc;
  }
  if (Array.isArray(obj)) {
    for (const v of obj) extractReadableText(v, acc, depth + 1);
    return acc;
  }
  if (obj && typeof obj === "object") {
    // Prefer the fields most likely to be prose, in a sensible reading order.
    const ordered = ["heading", "title", "kicker", "subtitle", "summary", "intro", "body", "content", "text", "sections", "chapters", "parts"];
    const keys = [...ordered.filter((k) => k in obj), ...Object.keys(obj).filter((k) => !ordered.includes(k))];
    for (const k of keys) {
      if (["slug", "id", "url", "href", "image", "coverImage", "author", "date", "readTime", "group", "topic", "pillar"].includes(k)) continue;
      extractReadableText(obj[k], acc, depth + 1);
    }
  }
  return acc;
}

/** Some essay bodies are stored as simple HTML (the post-Christian series;
 *  the client converts them with client/src/lib/htmlToMarkdown.ts). Treated
 *  as Markdown they would be escaped into one paragraph of visible tags, so
 *  they pass through here instead, reduced to an allow-list of prose tags
 *  with no attributes except a safe href. */
const HTML_BODY_HINT = /<\/?(p|h[1-6]|em|strong|blockquote|ul|ol|li|br|a)\b[^>]*>/i;
function isHtmlBody(s) {
  return HTML_BODY_HINT.test(String(s ?? ""));
}
function safeProseHtml(html) {
  const ALLOWED = new Set(["p", "h2", "h3", "h4", "em", "strong", "b", "i", "blockquote", "ul", "ol", "li", "a", "br", "hr"]);
  return String(html)
    .replace(/<(script|style|iframe|object|embed)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<(\/?)([a-z0-9]+)\b([^>]*)>/gi, (m, close, tag, attrs) => {
      const t = tag.toLowerCase();
      const level = t === "h1" ? "h2" : t; // h1 is reserved for the title
      if (!ALLOWED.has(level)) return "";
      if (level === "a" && !close) {
        const href = (attrs.match(/href="([^"]*)"/i) || [])[1] || "";
        const ok = /^(https?:\/\/|\/(?!\/)|mailto:)/i.test(href) && !/^javascript:/i.test(href);
        const local = ok ? href.replace(/^https?:\/\/(www\.)?(readlivewell\.com|livewellbyjamesbell\.co)/i, "") || "/" : "";
        return local ? `<a href="${escapeHtml(local)}">` : "";
      }
      return `<${close}${level}>`;
    });
}

/** Build the crawlable <article> body block for #root. */
function renderArticleBody({ title, subtitle, bare, contentHtml, sectionLabel, published, modified, related, summary, leadHtml }) {
  const parts = [
    `<article itemscope itemtype="https://schema.org/Article">`,
    sectionLabel ? `<p class="pre-eyebrow">${escapeHtml(sectionLabel)}</p>` : "",
    `<h1 itemprop="headline">${escapeHtml(title)}</h1>`,
    subtitle ? `<p class="pre-subtitle">${escapeHtml(subtitle)}</p>` : "",
    leadHtml || "",
    summary ? `<aside aria-label="In short"><p class="pre-eyebrow">In short</p><p>${escapeHtml(summary)}</p></aside>` : "",
    bare ? "" : bylineHtml(AUTHOR_NAME, published, modified),
    `<div itemprop="articleBody">`,
    contentHtml,
    `</div>`,
    related || "",
    `</article>`,
  ];
  // writeRoute wraps this in .prerender-content (styled in index.css).
  return parts.filter(Boolean).join("\n");
}

/**
 * The top of a Find Help page, in the order the page itself has it
 * (client/src/pages/help/CarePage.tsx): on a sensitive subject the crisis
 * lines come first, before the page's own code has arrived.
 */
function careBody(e, contentObj) {
  const { answer, ...rest } = contentObj;
  const crisis = e.sensitivity && e.sensitivity !== "ordinary"
    ? `<p class="pre-crisis">In danger or thinking about ending your life? Call or text <a class="crisis-tap" href="tel:988">988</a>, text <a class="crisis-tap" href="sms:741741?&amp;body=HOME">HOME to 741741</a>, or call <a class="crisis-tap" href="tel:911">911</a>. <a href="/help#help-now">More help lines</a></p>`
    : "";
  return [
    `<article itemscope itemtype="https://schema.org/Article">`,
    `<header class="pre-care">`,
    crisis,
    `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/help">Find Help</a></li><li><a href="/help/${escapeHtml(e.slug)}">${escapeHtml(e.title)}</a></li></ol></nav>`,
    `<h1 itemprop="headline">${escapeHtml(e.title)}</h1>`,
    mdToHtml(answer ?? ""),
    `</header>`,
    `<div itemprop="articleBody">`,
    ...extractReadableText(rest).map((p) => mdToHtml(p)).filter(Boolean),
    `</div>`,
    `</article>`,
  ].filter(Boolean).join("\n");
}

/** Turn a content object (or raw markdown) into the injected body HTML. */
function essaySummary(post) {
  return typeof post?.summary === "string" ? post.summary.trim() : "";
}

/** A teenager essay keeps its own title on the page. The search title says
 *  who it is for, so it does not share a title with the longer essay. */
function essaySearchTitle(slug, title) {
  if (typeof slug === "string" && slug.startsWith("teen-") && !/teen/i.test(title)) return `${title}, for teenagers`;
  if (slug === "what-the-bible-actually-says-about-money-and-wealth") return "What the Bible Actually Says About Money and Wealth";
  return SEARCH_TITLES[`/writing/${slug}`] || title;
}

/** The thirty "In short" boxes (client/src/data/answerBoxes.ts), loaded in main(). */
let ANSWER_BOXES = {};
function answerBox(routePath) {
  return ANSWER_BOXES[routePath] || null;
}
function described(routePath, fallback) {
  return answerBox(routePath)?.description || fallback;
}
function inShortHtml(box) {
  if (!box) return "";
  return `<aside class="in-short" aria-label="In short"><h2>${escapeHtml(box.question)}</h2><p><strong>In short.</strong> ${escapeHtml(box.text)}</p></aside>`;
}

function bodyFromContent({ title, subtitle, bare, sectionLabel, markdown, contentObj, published, modified, related, summary, routePath }) {
  let contentHtml = "";
  if (markdown) {
    contentHtml = isHtmlBody(markdown) ? safeProseHtml(markdown) : mdToHtml(markdown);
  } else if (contentObj) {
    // The title and the line under it are already above the text; a file that
    // opens by repeating them would say each twice.
    const said = new Set([title, subtitle].filter(Boolean).map((s) => String(s).trim()));
    const paras = extractReadableText(contentObj).filter((p, i) => i > 5 || !said.has(p));
    contentHtml = paras.map((p) => mdToHtml(p)).filter(Boolean).join("\n");
  }
  const leadHtml = inShortHtml(answerBox(routePath));
  if (!contentHtml && !related && !leadHtml) return "";
  // `bare`: the page itself opens straight onto its text, with no line or
  // byline under the title; "byline" leaves out the byline alone.
  return renderArticleBody({ title, subtitle: bare === true ? undefined : subtitle, bare, contentHtml, sectionLabel, published, modified, related, summary: summary || "", leadHtml });
}

function articleSchema(post, url, image) {
  const bodyText = markdownToPlainText(isHtmlBody(post.body) ? String(post.body).replace(/<[^>]+>/g, " ") : post.body);
  const routePath = String(url || "").startsWith(SITE_URL) ? String(url).slice(SITE_URL.length) : "";
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: described(routePath, essaySummary(post) || post.excerpt || post.title),
    ...(essaySummary(post) ? { abstract: essaySummary(post) } : {}),
    image: image || OG_DEFAULT,
    url,
    inLanguage: "en",
    datePublished: post.publishedAt
      ? new Date(post.publishedAt).toISOString()
      : new Date(post.createdAt).toISOString(),
    dateModified: post.updatedAt
      ? new Date(post.updatedAt).toISOString()
      : new Date(post.createdAt).toISOString(),
    ...(post.pillar ? { articleSection: post.pillar } : {}),
    ...(bodyText ? { articleBody: bodyText, wordCount: countWords(bodyText) } : {}),
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: AUTHOR_NAME,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-512.png`, width: 512, height: 512 },
    },
    isPartOf: { "@id": SITE_ID },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };
}

function bookSchema(book, url, image) {
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    description: book.description || book.title,
    author: { "@type": "Person", "@id": PERSON_ID, name: book.author || AUTHOR_NAME, url: `${SITE_URL}/about` },
    publisher: { "@id": ORG_ID },
    image: image || OG_DEFAULT,
    url,
  };
}

// BreadcrumbList so a search result shows the trail (Home › Section › Title)
// and the page's place in the site. crumbs: [{ name, path }] — path is relative
// to SITE_URL (empty string = the home page).
function breadcrumbSchema(crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}

// Route prefix → the section hub the item sits under (all verified real routes).
// The middle crumb of each library page's breadcrumb. Absent → a 2-level trail.
const SECTION_BY_ROUTE = {
  "/resources/context/": { name: "Context Guides", path: "/resources/context" },
  "/resources/context/world/": { name: "Bible background", path: "/resources/context" },
  "/life/": { name: "The Integrated Life", path: "/life" },
  "/resources/creeds/": { name: "Creeds & Confessions", path: "/resources/creeds" },
  "/theology/history/": { name: "Church History", path: "/theology/history" },
  "/studyguides/": { name: "Study Guides", path: "/studyguides" },
  "/how-tos/": { name: "How-To Library", path: "/how-tos" },
  "/plans/": { name: "Care Plans", path: "/plans" },
  "/tracks/": { name: "Tracks", path: "/tracks" },
  "/academy/": { name: "Academy", path: "/academy" },
  "/theology/doctrine/": { name: "Questions", path: "/theology/questions" },
  "/justice/topic/": { name: "Prophetic Justice", path: "/justice" },
  "/disruption/topic/": { name: "Prophetic Disruption", path: "/disruption" },
  "/wisdom/": { name: "Wisdom", path: "/wisdom" },
  "/help/": { name: "Find Help", path: "/help" },
  "/family/devotions/": { name: "Family Devotions", path: "/family/devotions" },
  "/topics/": { name: "Topics", path: "/topics" },
  "/answers/": { name: "Honest Answers", path: "/answers" },
  "/books/reviews/": { name: "Books James has reviewed", path: "/books/reviews" },
};

// ---------------------------------------------------------------------------
// Hub index pages shipped ~5.3KB of shell with no content: the essays are on
// their own prerendered pages (each carries its full body), but the hub itself
// listed nothing a crawler could follow or read. This injects a real, linked
// listing so each hub has substance and passes link equity to its children.
// Capped per hub: the sitemap carries the complete set, so a hub needs a
// representative body, not every row.
const HUB_LISTINGS = {
  // The public essay shelf only (client/src/lib/shelf.json), in shelf order.
  "/writing": { label: "Essays", cap: 150, load: () => {
    const shelf = loadEssayShelf(REPO_ROOT);
    return shelf.liveEssays().map((e) => {
      const rewrite = shelf.overrideRecords.get(e.slug);
      return { title: rewrite?.title || e.title, href: `/writing/${e.slug}`, blurb: rewrite ? rewrite.excerpt : e.blurb || "" };
    });
  } },
  "/books": { label: "Books", cap: 16, load: () => [
    { title: "The Deconstruction of Faith", href: "/books/deconstruction-of-faith", blurb: "Why people are leaving the church, and what comes after. Ebook." },
    { title: "The Reliability of Scripture", href: "/books/the-reliability-of-scripture", blurb: "Why we can trust the Bible we have. Ebook." },
    { title: "Raising Believers", href: "/books/raising-believers", blurb: "Christian parenting in a post-Christian world. Ebook." },
    { title: "Is Critical Race Theory Biblical?", href: "/books/critical-race-theory-biblical", blurb: "Race, justice, and what the church owes the world. Ebook." },
    { title: "What Does the Bible Really Say About Homosexuality?", href: "/books/bible-and-homosexuality", blurb: "The passages, the arguments and the people. Ebook." },
    { title: "What Does the Bible Say About Transgender Identity?", href: "/books/bible-and-transgender-identity", blurb: "Gender, the body and the church. Ebook." },
    { title: "The End of Christian America", href: "/books/the-end-of-christian-america", blurb: "What comes next for the church. Coming soon." },
    { title: "A Higher Allegiance", href: "/books/a-higher-allegiance", blurb: "Reclaiming Jesus from political idolatry. Coming soon." },
    { title: "Blind Spots", href: "/books/blind-spots", blurb: "How Christians misread the Bible, and how to see clearly. Coming soon." },
    { title: "Why Believe?", href: "/books/why-believe", blurb: "Honest answers to the hard questions about God. Coming soon." },
  ] },
  // The five roads on /start, each step by step, the two readers' pages, then where the road for someone new goes on.
  "/start": { label: "Start where you are", cap: 42, load: () => {
    const d = readJsonSafe("client/src/lib/startRoad.json") || {};
    return [
      ...(d.roads || []).flatMap((r) => [
        ...(r.track ? [{ title: `${r.chip}: the track, in ${r.track.sessions} sessions`, href: `/tracks/${r.track.slug}`, blurb: "Short sessions in order, about ten minutes each, with your place kept." }] : []),
        ...(r.steps || []).map((x) => ({ title: `${r.chip}: ${x.title}`, href: x.href, blurb: x.line })),
      ]),
      ...(d.pages || []).map((p) => ({ title: `${p.chip}: ${p.link}`, href: p.href, blurb: p.note })),
      ...(d.next || []).map((x) => ({ title: x.link, href: x.href, blurb: x.lead })),
    ];
  } },
  // Every track on /tracks (its own page lists its sessions), its leader's guide when it has one, and the whole track to print, from the tracks index (scripts/build-tracks-index.mjs).
  // A track's description whole, at the size its card sets it (dek: .pre-dek in index.css).
  "/tracks": { label: "Tracks", cap: 200, load: () => {
    const d = readJsonSafe("client/public/tracks/index.json") || {};
    return (d.tracks || []).flatMap((t) => [
      { title: t.title, href: `/tracks/${t.slug}`, blurb: t.subtitle, dek: true },
      ...(t.leader ? [{ title: `Leader's guide: ${t.title}`, href: `/tracks/${t.slug}/leader`, blurb: "How to run a small group through the track, and each session's group guide in order." }] : []),
      { title: `${t.title}: the whole track, to print`, href: `/tracks/${t.slug}/print`, blurb: "Every session on one page, a session to a sheet." },
    ]);
  } },
  // Every reading plan on /study/plans, opening the plan itself.
  "/study/plans": { label: "Bible reading plans", cap: 20, load: () => {
    const d = readJsonSafe("client/src/data/bible-reading-plans.json") || {};
    const fam = readJsonSafe("client/public/family-reading-plans.json") || [];
    return [
      { title: "The Bible in a year, 2027", href: "/study/bible/guides/whole-story-2027", blurb: "365 days, every chapter in the order the story happened." },
      ...(d.plans || []).map((p) => ({ title: p.title, href: `/downloads/reading-plans/${p.id}-letter.pdf`, blurb: `${p.days} days. A chart to print.` })),
      { title: "Proverbs in 31 Days", href: "/tools/proverbs-31", blurb: "31 days, a chapter a day." },
      { title: "The Bible's story", href: "/study/bible/story", blurb: "The whole Bible as one story in eleven parts, at your own pace." },
      ...(Array.isArray(fam) ? fam : []).map((p) => ({ title: p.title, href: "/family/reading-plans", blurb: `${p.days.length} days. For the family: ${String(p.audience).toLowerCase()}.` })),
    ];
  } },
  // Every question on /topics, opening the page it opens today.
  "/topics": { label: "Topics", cap: 40, load: () => {
    const d = readJsonSafe("client/public/topics/index.json");
    const shelf = loadEssayShelf(REPO_ROOT);
    // A row to an essay not public yet opens its stand-in, as the page does (lib/topics rowTarget).
    const opens = (r) => {
      const essay = /^\/writing\/([^/?#]+)$/.exec(String(r.href));
      return r.standIn && essay && !shelf.isPublic(decodeURIComponent(essay[1])) ? r.standIn : r.href;
    };
    return ((d && d.rows) || []).map((r) => ({ title: r.askedAs, href: opens(r), blurb: r.line || "" }));
  } },
  // Every door, room and page of the site catalogue, in its words (/explore).
  "/explore": { label: "Everything on LiveWell", cap: 200, load: () => catalogEntries().filter((e) => e.href.startsWith("/")) },
  "/studyguides": { label: "Study guides", cap: 120, load: () => storefrontListing("/studyguides") },
  "/resources/context": { label: "The world the Bible was written in", cap: 200, load: () => [
    ...(readJsonSafe("client/public/context/guides-index.json")?.guides ?? []).map((g) => ({ title: g.title, href: `/resources/context/${g.slug}`, blurb: g.blurb })),
    ...(readJsonSafe("client/public/context/worlds-index.json")?.worlds ?? []).map((w) => ({ title: w.title, href: `/resources/context/world/${w.id}`, blurb: w.blurb })),
  ] },
  "/resources/creeds": { label: "The creeds and confessions of the church", cap: 200, load: () =>
    (readJsonSafe("client/public/creeds/documents-index.json")?.documents ?? []).map((d) => ({ title: d.title, href: `/resources/creeds/${d.slug}`, blurb: d.blurb })) },
  "/study-guides": { label: "Study guides", cap: 120, load: () => storefrontListing("/study-guides") },
  // The Downloads shelf renders from the catalogue at runtime; give crawlers
  // the same list as plain links (built by build-catalogue.mjs before this
  // script runs). (/explore, the old Library, now 301s to /writing.)
  "/downloads": { label: "Downloads", cap: 200, load: () => {
    const c = readJsonSafe("client/public/catalogue/index.json");
    const paid = new Set(["Ebook", "Booklet", "Book", "Study guide"]);
    return ((c && c.items) || []).filter((i) => i.files && i.files.length && !paid.has(i.kind))
      .map((i) => ({ title: i.title, href: i.files[0].href, blurb: i.summary || "" }));
  } },
  // Read the whole story in 2027 (scripts/build-story-plan.mjs): each day
  // with its date and chapters, linked to the day's first chapter.
  // The family hub and tonight's forwarding page: the family pages of the
  // menu, then every devotion by name.
  "/family": { label: "For families", cap: 160, load: () => [...familyNavLinks(), ...familyDevotionLinks()] },
  "/family/tonight": { label: "For families", cap: 160, load: () => [...familyNavLinks(), ...familyDevotionLinks()] },
  "/family/devotions": { label: "Family devotions", cap: 160, load: () => familyDevotionLinks() },
  "/study/bible/guides/whole-story-2027": { label: "The days", cap: 365, load: () => {
    const p = readJsonSafe("client/public/bible/guides/whole-story-2027.json");
    return ((p && p.days) || []).map((d, i) => {
      const when = new Date(2027, 0, i + 1).toLocaleDateString("en-US", { month: "long", day: "numeric" });
      return { title: `Day ${i + 1}, ${when}: ${d.label}`, href: `/study/bible/${d.read[0][0]}/${d.read[0][1]}`, blurb: "" };
    });
  } },
};

// ---------------------------------------------------------------------------
// Full text for the pages that answer, teach and serve a family. Until
// 2026-11 the answers page, the family pages, the 208 "What the Bible Says"
// topics and the 31 doctrine pages shipped a head and an empty body, so a
// link preview, an archive, or an AI assistant that does not run scripts
// found no words on them (docs/work/audit-2026-11/technical.md, T5). Every
// line below is read from the data the page itself renders, under the
// headings the page itself uses. Nothing is written here.
const paras = (text) =>
  String(text ?? "").split(/\n{2,}/).map((x) => x.trim()).filter(Boolean).map((x) => `<p>${inline(x)}</p>`).join("\n");
const sec = (heading, body) => (body ? `<section><h2>${escapeHtml(heading)}</h2>\n${body}</section>` : "");
const article = (parts) => `<article>\n${parts.filter(Boolean).join("\n")}\n</article>`;
// A section of a very long list (the cross-book Bible pages hold several
// hundred entries). All but the first are marked so the browser lays them out
// only as they near the screen (.pre-far in index.css); the words are all in
// the file for a reader without scripts.
const far = (i, heading, body) => (body ? `<section${i ? ' class="pre-far"' : ""}><h2>${escapeHtml(heading)}</h2>\n${body}</section>` : "");

/** A list of plain data written inside a page's own file (`const NAME: Type[] = [ ... ];`), read as it stands. */
function pageData(file, name) {
  const src = fs.readFileSync(path.join(REPO_ROOT, file), "utf8");
  const m = src.match(new RegExp(`^const ${name}: \\w+\\[\\] = (\\[\\n[\\s\\S]*?\\n\\]);`, "m"));
  if (!m) throw new Error(`${file} has no list named ${name}`);
  return vm.runInNewContext(m[1]);
}

/** An argued answer's parts and sources (answers.ts `sections`, `sources`), as plain HTML. */
function argued(a) {
  const parts = (a.sections ?? []).map((sec) => {
    const body = sec.body
      .map((b) =>
        typeof b === "string"
          ? `<p>${escapeHtml(b)}</p>`
          : `<figure><figcaption>${escapeHtml(b.kind)}</figcaption><ol>${b.premises.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ol><p>So: ${escapeHtml(b.conclusion)}</p></figure>`,
      )
      .join("\n");
    return `<h2>${escapeHtml(sec.heading)}</h2>\n${body}`;
  });
  const sources = a.sources ?? [];
  if (sources.length) {
    const li = (x) =>
      `<li>${escapeHtml(x.author)}, ${x.in ? `&ldquo;${escapeHtml(x.title)},&rdquo; <cite>${escapeHtml(x.in)}</cite>` : `<cite>${escapeHtml(x.title)}</cite>`} (${escapeHtml(x.year)}).${x.note ? ` ${escapeHtml(x.note)}` : ""}</li>`;
    parts.push(`<h2>Sources and further reading</h2>\n<ul>${sources.map(li).join("")}</ul>`);
  }
  return parts.join("\n");
}

/** client/src/data/answers.ts is TypeScript; bundle it once to read it. */
let answersCache;
async function loadAnswers() {
  if (answersCache) return answersCache;
  try {
    const out = buildSync({ entryPoints: [path.join(REPO_ROOT, "client/src/data/answers.ts")], bundle: true, format: "esm", write: false, logLevel: "silent" });
    const mod = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`);
    answersCache = Array.isArray(mod.ANSWERS) ? mod.ANSWERS : [];
  } catch {
    answersCache = [];
  }
  return answersCache;
}

/** A TypeScript data module bundled once and read (answers, argument cases, question groups). */
const tsCache = new Map();
async function loadTs(rel) {
  if (tsCache.has(rel)) return tsCache.get(rel);
  let mod = {};
  try {
    const out = buildSync({ entryPoints: [path.join(REPO_ROOT, rel)], bundle: true, format: "esm", write: false, logLevel: "silent" });
    mod = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`);
  } catch { /* leave empty */ }
  tsCache.set(rel, mod);
  return mod;
}

/** The church's ages, the course and the longer essays, as the history door lists them. */
function historyDoorBody(title) {
  const t = readJsonSafe("client/public/theology/church-history-timeline.json");
  const idx = readJsonSafe("client/public/history/essays-index.json");
  const eras = (t && t.eras) || [];
  const essays = (idx && idx.essays) || [];
  if (!eras.length || !essays.length) return null;
  const course = essays.filter((e) => typeof e.course === "number").sort((a, b) => a.course - b.course);
  const deeper = essays.filter((e) => typeof e.course !== "number");
  const link = (e, label) => `<li><a href="/theology/history/${escapeHtml(e.slug)}">${escapeHtml(label)}</a> ${escapeHtml(e.dateRange || "")}</li>`;
  const ages = eras.map((era) => {
    const lessons = course.filter((e) => e.era === era.name).map((e) => link(e, `Lesson ${e.course}: ${e.title}`)).join("\n");
    return `<li><h3>${escapeHtml(era.name)}</h3><p>${escapeHtml(era.range)}</p>${lessons ? `<ul>\n${lessons}\n</ul>` : ""}</li>`;
  }).join("\n");
  return {
    html: article([
      `<p class="pre-eyebrow">History</p>`,
      `<h1>Church history</h1>`,
      `<p class="pre-subtitle">Two thousand years, from the apostles to today.</p>`,
      sec("The timeline", `<ol aria-label="The seven ages of the church">\n${ages}\n</ol>`),
      sec("The course", `<ol>\n${course.map((e) => link(e, e.title)).join("\n")}\n</ol>`),
      sec("Go deeper", `<ul>\n${deeper.map((e) => link(e, e.title)).join("\n")}\n</ul>`),
      sec("Ways in", [
        `<ul>`,
        `<li><a href="/theology/history/people">People of church history</a></li>`,
        `<li><a href="/resources/creeds">Creeds and confessions</a></li>`,
        `<li><a href="/theology/traditions">Christian traditions</a></li>`,
        `<li><a href="/theology/history#councils">The councils</a></li>`,
        `<li><a href="/theology/history#heresies">The heresies</a></li>`,
        `</ul>`,
      ].join("\n")),
    ]),
  };
}

/** The family pages of the site catalogue (client/src/lib/siteCatalog.ts), in its words. */
function familyNavLinks() {
  return catalogEntries().filter((e) => e.href.startsWith("/family"));
}

/** Every entry of the site catalogue, read as text: one line each, id, name, line, href. */
function catalogEntries() {
  const src = fs.readFileSync(path.join(REPO_ROOT, "client/src/lib/siteCatalog.ts"), "utf8");
  return [...src.matchAll(/name: "([^"]+)", line: "([^"]*)", href: "([^"]+)"/g)].map((m) => ({ title: m[1], href: m[3], blurb: m[2] }));
}

/** Weekly devotions and the daily sets, by the id the family index gives them. */
let devotionCache;
function devotionById(id) {
  if (!devotionCache) {
    devotionCache = new Map();
    const index = readJsonSafe("client/public/family/index.json");
    const files = new Set((index?.devotions ?? []).map((d) => d.file).filter(Boolean));
    for (const file of files) {
      const data = readJsonSafe(`client/public${file}`);
      if (!data) continue;
      const weekly = Array.isArray(data) ? data : Array.isArray(data.devotions) ? data.devotions : null;
      if (weekly) for (const d of weekly) if (d?.id) devotionCache.set(d.id, d);
    }
    const seasonal = readJsonSafe("client/public/family-seasonal.json") ?? {};
    for (const d of index?.devotions ?? []) {
      if (d.kind !== "seasonal") continue;
      const key = Object.keys(seasonal).find((k) => k.toLowerCase() === String(d.set).replace(/-/g, "").toLowerCase());
      const day = key && (seasonal[key] ?? []).find((x) => x.day === d.day);
      if (day) devotionCache.set(d.id, day);
    }
  }
  return devotionCache.get(id) ?? null;
}

/** A family devotion under the page's own headings: Read, Talk, Do, Pray. */
function devotionBody(row) {
  const d = devotionById(row.id);
  if (!d) return "";
  const questions = Array.isArray(d.questions)
    ? d.questions
    : d.questions && typeof d.questions === "object"
      ? Object.values(d.questions).flat()
      : d.question ? [d.question] : [];
  return article([
    `<p class="pre-eyebrow">${escapeHtml(row.theme || row.label || "Family devotion")}</p>`,
    `<h1>${escapeHtml(row.title)}</h1>`,
    d.bigIdea ? `<p class="pre-subtitle">${escapeHtml(d.bigIdea)}</p>` : "",
    sec("Read", [d.passage ? `<p><strong>${escapeHtml(d.passage)}</strong></p>` : "", d.passageText ? `<blockquote>${escapeHtml(d.passageText)}</blockquote>` : ""].join("\n")),
    sec("Talk", [paras(d.reflection), questions.length ? `<ul>${questions.filter((q) => typeof q === "string").map((q) => `<li>${escapeHtml(q)}</li>`).join("\n")}</ul>` : ""].join("\n")),
    d.activity ? sec("Do", paras(d.activity)) : "",
    d.prayer ? sec("Pray", paras(d.prayer)) : "",
  ]);
}

/** A "What the Bible Says" topic: the framing, the verses, and the three lenses. */
function wisdomBody(t) {
  const verses = (t.verses ?? []).filter((v) => v?.text)
    .map((v) => `<blockquote>${escapeHtml(v.text)} <strong>${escapeHtml(v.ref ?? "")}</strong></blockquote>`).join("\n");
  return article([
    `<p class="pre-eyebrow">What the Bible Says</p>`,
    `<h1>${escapeHtml(t.label)}</h1>`,
    t.framing ? `<p class="pre-subtitle">${escapeHtml(t.framing)}</p>` : "",
    sec("What Scripture says", verses),
    sec("The world it was written in", paras(t.cultural)),
    sec("How the church has understood it", paras(t.historical)),
    ...wisdomDeep(t.id, t.application),
  ]);
}

/** A topic written in full (client/public/wisdom/entry/<id>.json, deep): the whole Bible's wisdom, the often-misread verses, the prayer. */
function wisdomDeep(id, application) {
  const d = readJsonSafe(`client/public/wisdom/entry/${id}.json`)?.deep;
  if (!d) return [sec("Living it now", paras(application))];
  return [
    sec("What the whole Bible says", (d.whole ?? []).map((p) => paras(p)).join("\n")),
    sec("Often misread", (d.misread ?? []).map((m) => `<blockquote>${escapeHtml(m.text)} <strong>${escapeHtml(m.ref)}</strong></blockquote>\n${paras(m.says)}`).join("\n")),
    sec("Pray", `<blockquote>${escapeHtml(d.prayer?.text ?? "")} <strong>${escapeHtml(d.prayer?.ref ?? "")}</strong></blockquote>`),
  ];
}

/** A debated doctrine, step by step, as the page lays it out. */
function doctrineBody(e) {
  const d = readJsonSafe(`client/public/theology/${e.slug}.json`);
  if (!d) return "";
  const loose = (obj, skip = []) => {
    const copy = { ...obj };
    for (const k of skip) delete copy[k];
    return extractReadableText(copy).map((x) => mdToHtml(x)).filter(Boolean).join("\n");
  };
  const positions = (d.positions ?? []).map((pos) =>
    `<h3>${escapeHtml(pos.name ?? "")}</h3>\n${pos.inOneLine ? `<p><em>${escapeHtml(pos.inOneLine)}</em></p>` : ""}\n${loose(pos, ["name", "inOneLine"])}`
  ).join("\n");
  const evidence = (d.biblicalEvidence ?? []).map((b) =>
    `<h3>${escapeHtml(b.passage ?? "")}</h3>\n${loose(b, ["passage"])}`
  ).join("\n");
  return article([
    `<h1>${escapeHtml(d.title ?? e.title)}</h1>`,
    d.subtitle ? `<p class="pre-subtitle">${escapeHtml(d.subtitle)}</p>` : "",
    d.triageNote ? paras(d.triageNote) : "",
    sec("The question", paras(d.question)),
    sec("Why it matters", paras(d.whyItMatters)),
    sec("The positions", positions),
    sec("The biblical evidence", evidence),
    sec("Weighing it", paras(d.weighing)),
    sec("Charitable disagreement", paras(d.charitableDisagreement)),
  ]);
}

/** A world portrait (/resources/context/world/:id): the intro, every part with the passages it opens, and the sources, as the page shows them. */
function worldBody(e) {
  const d = readJsonSafe(`client/public/context/worlds/${e.id}.json`);
  if (!d) return "";
  const p = (x) => `<p>${escapeHtml(x)}</p>`;
  const parts = (d.parts ?? []).map((part, i) => {
    const read = (part.read ?? []).map((r) =>
      `<li><blockquote><p>${escapeHtml(r.text)}</p><p><a href="${escapeHtml(r.href)}">${escapeHtml(r.ref)}</a></p></blockquote>${p(r.note)}</li>`
    ).join("\n");
    return `<section id="${escapeHtml(part.id)}"><p class="pre-eyebrow">Part ${i + 1} of ${d.parts.length}</p><h2>${escapeHtml(part.title)}</h2>\n${p(part.line)}\n${(part.body ?? []).map(p).join("\n")}${read ? `\n<h3>How it changes what you read</h3>\n<ul>${read}</ul>` : ""}</section>`;
  });
  const books = (d.sources?.modern ?? []).map((b) => `<li>${escapeHtml(`${b.author}, ${b.title}${b.in && b.in !== "an essay" ? `, ${b.in}` : ""} (${b.year}).`)}</li>`).join("");
  const ancient = (d.sources?.ancient ?? []).map((a) => `<li>${escapeHtml(a.name)}${a.note ? `. ${escapeHtml(a.note)}` : ""}</li>`).join("");
  return article([
    `<p class="pre-eyebrow">Bible background</p>`,
    `<h1>${escapeHtml(d.title ?? e.title)}</h1>`,
    d.line ? `<p class="pre-subtitle">${escapeHtml(d.line)}</p>` : "",
    (d.intro ?? []).map(p).join("\n"),
    ...parts,
    sec("Sources and further reading", `<h3>Ancient sources</h3><ul>${ancient}</ul><h3>Modern books</h3><ul>${books}</ul>`),
  ]);
}

const PAGE_BODIES = {
  // How culture reads the Bible: the page's own data file and the essays it
  // orders (pages/TheologyReadingTheBible.tsx).
  "/theology/reading-the-bible": async () => {
    const d = readJsonSafe("client/public/theology/reading-the-bible.json");
    const essays = new Map((readJsonSafe("client/public/history/essays-index.json")?.essays ?? []).map((e) => [e.slug, e]));
    if (!d) return null;
    const eras = d.eras.map((s) => essays.get(s)).filter(Boolean);
    return {
      html: article([
        `<h1>How culture reads the Bible</h1>`,
        mdToHtml(d.intro),
        sec("How the church has read the Bible", `<ol>\n${eras.map((e) => `<li><a href="/theology/history/${escapeHtml(e.slug)}">${escapeHtml(e.title)}</a> (${escapeHtml(e.dateRange)}). ${escapeHtml(e.blurb)}</li>`).join("\n")}\n</ol>`),
        sec("The scholars who help us see the lens", `<ul>\n${d.interpreters.map((x) => `<li><strong>${escapeHtml(x.name)}</strong>${x.dates ? ` (${escapeHtml(x.dates)})` : ""}, <cite>${escapeHtml(x.work)}</cite> (${escapeHtml(x.year)}). ${escapeHtml(x.saw)}</li>`).join("\n")}\n</ul>`),
        d.guides.length ? sec("Guides on reading past your own culture", `<ul>\n${d.guides.map((g) => `<li><a href="${escapeHtml(g.href)}">${escapeHtml(g.title)}</a></li>`).join("\n")}\n</ul>`) : "",
      ]),
    };
  },
  // The Study Bible's front page: its head, then the 66 books in their seven
  // sections, each a link to its book, as BookCase lays them out
  // (pages/study-bible/BibleFront.tsx; the sections from bookFacts.ts).
  "/study/bible": async () => {
    const books = readJsonSafe("client/public/bible/books.json") ?? [];
    const src = fs.readFileSync(path.join(REPO_ROOT, "client/src/pages/study-bible/bookFacts.ts"), "utf8");
    const sections = [...src.matchAll(/\{ id: "[a-z]+", label: "([^"]+)", short: "[^"]+", from: (\d+), to: (\d+) \}/g)].map((m) => ({ label: m[1], from: Number(m[2]), to: Number(m[3]) }));
    if (books.length !== 66 || sections.length !== 7) return null;
    const shelf = sections
      .map((s) => `<section><h3>${escapeHtml(s.label)}</h3>\n<ul>\n${books.slice(s.from, s.to + 1).map((b) => `<li><a href="/study/bible/${escapeHtml(b.slug)}">${escapeHtml(b.name)}</a></li>`).join("\n")}\n</ul></section>`)
      .join("\n");
    return {
      html: article([
        `<h1>The Study Bible</h1>`,
        `<p class="pre-subtitle">The Berean Standard Bible, with notes on every chapter.</p>`,
        `<section><h2>The 66 books</h2>\n${shelf}</section>`,
      ]),
    };
  },
  // The tools door: its head, then every tool by its one name and its job, in
  // its group, as pages/ToolsBody.tsx lists them (lib/toolsList.ts).
  "/tools": async () => {
    const { TOOL_GROUPS = [] } = await loadTs("client/src/lib/toolsList.ts");
    if (!TOOL_GROUPS.length) return null;
    const groups = TOOL_GROUPS.map(
      (g) => `<section><h2>${escapeHtml(g.name)}</h2>\n<p>${escapeHtml(g.line)}</p>\n<ul>\n${g.tools.map((t) => `<li><a href="${escapeHtml(t.href)}">${escapeHtml(t.name)}</a><p>${escapeHtml(t.job)}</p></li>`).join("\n")}\n</ul></section>`,
    );
    return {
      html: article([`<h1>Tools and resources</h1>`, `<p class="pre-subtitle">Every tool on LiveWell, free, and each one works on a phone.</p>`, ...groups]),
    };
  },
  // Everything on LiveWell: its head in the page's own words
  // (pages/Everything.tsx), then the catalogue as the hub listing gives it.
  "/explore": async () => {
    const list = hubListingHtml("/explore", { heading: false });
    if (!list) return null;
    return {
      html: article([`<h1>Everything on LiveWell</h1>`, `<p class="pre-lede">Every door, room and tool, on one page. Type to find one.</p>`, list]),
    };
  },
  // Search: its head and the line it shows before anything is typed
  // (pages/Search.tsx). The box itself waits for the page, so nothing typed
  // into a held copy is lost.
  "/search": async () => ({
    html: article([
      `<h1>Search LiveWell</h1>`,
      `<p>Ask in your own words, or type a passage like John 3:16. Find Help, the essays, the answers, the plans, the guides, the family devotions, and the tools are all in here.</p>`,
    ]),
  }),
  // Find Help: the crisis line first, word for word as the page has it
  // (pages/Help.tsx), so 988, the Crisis Text Line and 911 can be called or
  // texted from the first paint, before the app has loaded, and without it;
  // then the page's head and the needs most people bring, the same twelve
  // (client/src/data/help-chips.json). The crisis section is not held: it
  // comes with the page, under the chips, where it stays. No search box, so
  // nothing typed into a held copy is lost.
  "/help": async () => {
    const chips = readJsonSafe("client/src/data/help-chips.json") ?? [];
    const needs = (readJsonSafe("client/public/needs/index.json")?.needs ?? []).filter((n) => n.page);
    if (!chips.length) return null;
    const rest = needs.filter((n) => !chips.some((c) => c.slug === n.slug));
    return {
      html: article([
        `<p>In danger or thinking about ending your life? Call or text <a class="crisis-tap" href="tel:988">988</a>, text <a class="crisis-tap" href="sms:741741?&amp;body=HOME">HOME to 741741</a>, or call <a class="crisis-tap" href="tel:911">911</a>. <a href="#help-now">More lines below</a></p>`,
        `<h1>Find Help</h1>`,
        `<p class="pre-subtitle">What are you facing?</p>`,
        `<p class="pre-lede">Say it the way you would say it to a friend. Each page here starts with what you are carrying, reads Scripture in context, and ends with something you can do this week and people who can help.</p>`,
        `<section><h2 class="pre-kicker">What people bring most</h2>\n<ul>\n${chips.map((c) => `<li><a href="/help/${escapeHtml(c.slug)}">${escapeHtml(c.title)}</a></li>`).join("\n")}\n</ul></section>`,
        rest.length ? `<section><h2>Every page</h2>\n<ul>\n${rest.map((n) => `<li><a href="/help/${escapeHtml(n.slug)}">${escapeHtml(n.title)}</a></li>`).join("\n")}\n</ul></section>` : "",
      ]),
    };
  },
  // The Wisdom Finder: its head in the page's own words (ToolHead in
  // pages/tools/WisdomFinder.tsx, the name from lib/toolsList.ts), then the
  // areas of life, each opening that area on the page (finder.json).
  "/tools/wisdom-finder": async () => {
    const { TOOL_LIST = [] } = await loadTs("client/src/lib/toolsList.ts");
    const tool = TOOL_LIST.find((t) => t.id === "wisdom-finder");
    const finder = readJsonSafe("client/public/wisdom/finder.json");
    if (!tool || !finder?.areas?.length) return null;
    const areas = finder.areas.map((a) => `<li><a href="/tools/wisdom-finder?area=${escapeHtml(a.id)}">${escapeHtml(a.name)}</a><p>${escapeHtml(a.line)}</p></li>`).join("\n");
    return {
      html: article([
        `<h1>${escapeHtml(tool.name)}</h1>`,
        `<p>Say what you are facing in your own words, or choose an area of life. Each of the ${finder.topics.length} subjects has its own page: the passages that bear on it, each opening to the paragraph it sits in.</p>`,
        sec("Browse by area of life", `<ul>\n${areas}\n</ul>`),
      ]),
    };
  },
  // The Downloads page: its top and its first shelf of books, covers and all,
  // so the first cover (the page's largest paint on a phone) is drawn from the
  // HTML instead of after the app starts; then every download as a plain link,
  // as before. Each cover keeps its 400 by 600 box (the same file and width as
  // the real shelf), so nothing moves when it arrives; the head preloads the
  // first one (headExtra) and the others load lazily.
  "/downloads": async () => {
    const html = [
      `<h1>Downloads</h1>`,
      `<p class="pre-subtitle">Every printable, in one place</p>`,
      `<p>Ebooks are on the <a href="/books">books</a> page. Study guide PDFs are on the <a href="/studyguides">study guides</a> page.</p>`,
      hubListingHtml("/downloads", { heading: false }),
    ].join("\n");
    return { html };
  },
  "/books/reviews": async () => {
    const data = readJsonSafe("client/src/data/book-reviews.json");
    const reviews = data?.reviews ?? [];
    if (!reviews.length) return null;
    const amazonMod = await loadTs("shared/amazonAssociate.ts");
    const tagLink = amazonMod.withAmazonTag || ((href) => href);
    const disclosure = amazonMod.AMAZON_ASSOCIATE_DISCLOSURE || "As an Amazon Associate, LiveWell Publishing earns from qualifying purchases.";
    const tag = amazonMod.AMAZON_ASSOCIATE_TAG || "livewell0b41-20";
    const card = (r) => {
      const amazon = r.amazonUrl ? `<p><a href="${escapeHtml(tagLink(r.amazonUrl))}">Find it on Amazon</a></p>` : "";
      const lead = (r.paragraphs && r.paragraphs[0]) || "";
      return `<li><a href="${escapeHtml(r.href)}">${escapeHtml(r.title)}</a><p>${escapeHtml(`${r.author}. ${r.publisher}, ${r.year}.`)}</p><p>${escapeHtml(lead)}</p>${amazon}</li>`;
    };
    return {
      html: article([
        `<h1>Theological book reviews</h1>`,
        `<p class="pre-subtitle">James Bell. LiveWell Publishing.</p>`,
        `<ul>\n${reviews.map(card).join("\n")}\n</ul>`,
        `<p>${escapeHtml(disclosure)} Links use ?tag=${escapeHtml(tag)}.</p>`,
        `<p><a href="/books">Books by James Bell</a></p>`,
        `<p><a href="/studyguides">Downloadable study guides and pastor resources</a></p>`,
      ]),
    };
  },
  // Three pages whose words arrive by fetch, so a crawler read an empty page
  // until 2026-12-24: the short answers, the glossary, the traditions. Each
  // carries its own data file's words, and nothing else.
  "/theology/questions": async () => {
    const qs = readJsonSafe("client/public/theology/questions.json")?.questions ?? [];
    if (!qs.length) return null;
    const groups = [...new Set(qs.map((q) => q.category))];
    return {
      schemas: [{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: qs.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.shortAnswer } })),
      }],
      html: article([
        `<h1>More questions, answered short</h1>`,
        `<p class="pre-lede">Nobody starts by searching for a doctrine. They start with a question that keeps them up at night. Here are the real ones, answered plainly and without flinching, each one opening a door to the fuller study behind it. The plain-language versions live at <a href="/answers">questions people ask</a>.</p>`,
        ...groups.map((g, i) => far(i, g, qs.filter((q) => q.category === g).map((q) =>
          `<h3>${escapeHtml(q.question)}</h3>\n${mdToHtml(q.shortAnswer)}${q.doctrine ? `<p><a href="/theology/doctrine/${escapeHtml(q.doctrine)}">${escapeHtml(q.doctrineTitle)}</a></p>` : ""}`).join("\n"))),
      ]),
    };
  },
  "/theology/glossary": async () => {
    const terms = readJsonSafe("client/public/theology/theology-glossary.json")?.terms ?? [];
    if (!terms.length) return null;
    return {
      html: article([
        `<h1>Theology glossary</h1>`,
        `<p class="pre-subtitle">Every word, explained plainly.</p>`,
        ...Array.from({ length: Math.ceil(terms.length / 20) }, (_, k) => `<dl${k ? ' class="pre-far"' : ""}>\n${terms.slice(k * 20, k * 20 + 20).map((x) => `<dt>${escapeHtml(x.term)}</dt><dd>${escapeHtml(x.definition || x.short)}</dd>`).join("\n")}\n</dl>`),
      ]),
    };
  },
  "/theology/traditions": async () => {
    const d = readJsonSafe("client/public/theology/traditions.json");
    if (!d?.traditions?.length) return null;
    return {
      html: article([
        `<h1>Christian traditions</h1>`,
        `<p class="pre-subtitle">Why are there so many churches?</p>`,
        mdToHtml(d.intro),
        far(1, "The one faith underneath", mdToHtml(d.sharedCore)),
        ...d.traditions.map((x) => far(1, x.name, [x.born, x.treasures, x.distinctives, x.howItReadsTheDebates, x.aFairWord].filter(Boolean).map((s) => mdToHtml(s)).join("\n"))),
      ]),
    };
  },
  // Six more whose words arrived by fetch, or sat inside a tool a crawler
  // cannot press (2026-12-24). Heading and line are each page's own.
  "/theology/creeds": async () => {
    const d = readJsonSafe("client/public/theology/theology-creeds.json");
    if (!d?.creeds?.length) return null;
    return {
      html: article([
        `<h1>The creeds in brief</h1>`,
        `<p class="pre-subtitle">The faith, in its own words.</p>`,
        ...d.creeds.map((c, i) => far(i, c.name, `<p>${escapeHtml(c.era)}</p>\n${mdToHtml(c.note)}\n${mdToHtml(c.text)}`)),
        far(1, "The confessions", d.confessions.map((c) => `<h3>${escapeHtml(c.name)}</h3>\n<p>${escapeHtml(`${c.tradition} · ${c.year}`)}</p>\n${mdToHtml(c.summary)}`).join("\n")),
      ]),
    };
  },
  "/theology/how-to-use": async () => {
    const m = readJsonSafe("client/public/theology/methodology.json");
    if (!m?.triageLevels?.length) return null;
    return {
      html: article([
        `<h1>How to use the doctrine studies</h1>`,
        `<p class="pre-subtitle">${escapeHtml(m.subtitle)}</p>`,
        far(0, m.triageHeading, mdToHtml(m.triageIntro) + m.triageLevels.map((l) => `<h3>${escapeHtml(l.label)}: ${escapeHtml(l.headline)}</h3>\n${mdToHtml(l.body)}`).join("\n")),
        far(1, m.lensHeading, mdToHtml(m.lensBody)),
        far(1, m.clearlyHeading, mdToHtml(m.clearlyBody)),
        far(1, m.humilityHeading, mdToHtml(m.humilityBody)),
        far(1, m.formationHeading, mdToHtml(m.formationBody)),
      ]),
    };
  },
  "/theology/which-view": async () => {
    const quizzes = readJsonSafe("client/public/theology/theology-diagnostics.json")?.quizzes ?? [];
    if (!quizzes.length) return null;
    return {
      html: article([
        `<h1>Where do you lean, and why?</h1>`,
        ...quizzes.map((q, i) => far(i, q.title, `${mdToHtml(q.intro)}\n${mdToHtml(q.disclaimer)}\n<ul>${q.results.map((r) => `<li>${escapeHtml(r.name)}. ${escapeHtml(r.blurb)}</li>`).join("")}</ul>`)),
      ]),
    };
  },
  "/nation/scorecard": async () => {
    const d = readJsonSafe("client/public/nation/scorecard.json");
    if (!d?.themes?.length) return null;
    return {
      html: article([
        `<h1>How close is each party to the Bible?</h1>`,
        mdToHtml(d.intro),
        ...d.themes.map((x) => far(1, x.name, `${mdToHtml(x.biblicalTeaching)}\n${d.parties.map((y) => `<h3>${escapeHtml(y.label)}: ${escapeHtml(x.scores[y.id].verdict)}</h3>\n${mdToHtml(x.scores[y.id].note)}`).join("\n")}`)),
        mdToHtml(d.closing),
      ]),
    };
  },
  "/nation/policy": async () => {
    const d = readJsonSafe("client/public/nation/policy.json");
    if (!d?.laws?.length) return null;
    return {
      html: article([
        `<h1>What would a biblical government look like?</h1>`,
        `<p class="pre-subtitle">If we actually had a biblical government.</p>`,
        mdToHtml(d.intro),
        ...d.laws.map((l) => far(1, l.name, [`${l.reference}`, l.whatItWas, l.thePrinciple, l.modernPolicy, l.leftEcho, l.rightEcho, l.theCatch].map((s) => mdToHtml(s)).join("\n"))),
        mdToHtml(d.closing),
      ]),
    };
  },
  "/tools/parenting-guide": async () => {
    const groups = pageData("client/src/pages/tools/ParentingGuide.tsx", "AGE_GROUPS");
    if (!groups?.length) return null;
    return {
      html: article([
        `<h1>What Your Child Needs at Each Age</h1>`,
        ...groups.map((g, i) => far(i, `${g.label}, ${g.range.replace(/^Ages/, "ages")}`, [
          ...g.needs.map((n) => `<h3>${escapeHtml(n.title)}</h3>\n<p>${escapeHtml(n.description)}</p>`),
          ...g.talkAboutGod.map((s) => `<p>${escapeHtml(s)}</p>`),
          ...g.mistakes.map((m) => `<h3>${escapeHtml(m.mistake)}</h3>\n<p>${escapeHtml(m.why)}</p>\n<p>${escapeHtml(m.instead)}</p>`),
          `<h3>${escapeHtml(g.practice.title)}</h3>\n<p>${escapeHtml(g.practice.description)}</p>`,
        ].join("\n"))),
      ]),
    };
  },
  "/tools/bible-says": async () => {
    const topics = pageData("client/src/pages/tools/BibleReference.tsx", "TOPICS");
    if (!topics?.length) return null;
    return {
      html: article([
        `<h1>Misused Bible Verses: What They Actually Mean</h1>`,
        ...topics.map((x, i) => far(i, x.title, [
          `<p>${escapeHtml(x.introduction)}</p>`,
          ...x.passages.map((v) => `<h3>${escapeHtml(v.reference)}</h3>\n<p>${escapeHtml(v.misuse)}</p>\n<p>${escapeHtml(v.teaches)}</p>`),
          `<p>${escapeHtml(x.takeaway)}</p>`,
        ].join("\n"))),
      ]),
    };
  },
  "/family/devotions": async () => {
    return {
      html: article([
        `<h1>A devotion a week, together.</h1>`,
        `<p class="pre-lede">Seventy-two weekly devotions, more than a year of them, plus daily readings for Thanksgiving week, Advent, and Holy Week.</p>`,
        hubListingHtml("/family/devotions", { heading: false }),
      ]),
    };
  },
  // The index of the Honest Answers: every question, grouped as the page
  // groups them, each linking to its own page. Each row carries the answer's
  // slug as its id, so an old /answers#<slug> link still lands on it with
  // scripts off.
  "/answers": async (title) => {
    const answers = await loadAnswers();
    if (!answers.length) return null;
    const { QUESTION_GROUPS = [] } = await loadTs("client/src/data/questionGroups.ts");
    const bySlug = new Map(answers.map((a) => [a.slug, a]));
    const row = (a) => `<li id="${escapeHtml(a.slug)}"><a href="/answers/${escapeHtml(a.slug)}">${escapeHtml(a.question)}</a></li>`;
    const listed = new Set();
    const groups = QUESTION_GROUPS.map((g) => {
      const items = g.answers.map((s) => bySlug.get(s)).filter(Boolean);
      items.forEach((a) => listed.add(a.slug));
      return items.length ? sec(g.name, `<ul>\n${items.map(row).join("\n")}\n</ul>`) : "";
    });
    const rest = answers.filter((a) => !listed.has(a.slug));
    return {
      html: article([
        `<h1>Honest answers to hard questions</h1>`,
        ...groups,
        rest.length ? sec("More questions", `<ul>\n${rest.map(row).join("\n")}\n</ul>`) : "",
      ]),
    };
  },
  // How to study the Bible: the seven steps, word for word from the one
  // source the page and the guided study read (client/src/lib/study-method.ts).
  "/study/how-to-study": async () => {
    const { STUDY_STEPS = [], KEPT_HERE = "" } = await loadTs("client/src/lib/study-method.ts");
    if (!STUDY_STEPS.length) return null;
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>How to study the Bible</h1>`,
        `<p class="pre-subtitle">Seven steps that work on any chapter. Learn them here, then try them on a real one.</p>`,
        sec("Seven steps, in order", `<ol>\n${STUDY_STEPS.map((s) => `<li><strong>${escapeHtml(s.title)}.</strong> ${escapeHtml(s.what)}</li>`).join("\n")}\n</ol>\n<p>${escapeHtml(KEPT_HERE)}</p>`),
        `<p><a href="/study/bible/john/3?study=walk">Try it on John 3</a></p>`,
      ]),
    };
  },
  // The Bible's timeline: every book page's timeline entries, by the stretch of
  // years each is listed in, in the book's own words, with the way to its book
  // (client/public/bible/explore/timeline.json, built from the book pages).
  "/study/timeline": async () => {
    const d = readJsonSafe("client/public/bible/explore/timeline.json");
    if (!d?.entries?.length) return null;
    const books = new Map(d.books.map((b) => [b.slug, b]));
    const row = (e) => {
      const b = books.get(e.book);
      const href = e.ch ? `/study/bible/${b.slug}/${e.ch}${e.v ? `#v${e.v}` : ""}` : `/study/bible/${b.slug}`;
      const name = e.ch ? `${b.slug === "psalms" ? "Psalm" : b.name} ${e.ch}${e.v ? `:${e.v}` : ""}` : b.name;
      return `<li><strong>${escapeHtml(e.when)}.</strong> ${escapeHtml(e.what)} <a href="${href}">${escapeHtml(name)}</a></li>`;
    };
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>The Bible's timeline</h1>`,
        `<p class="pre-subtitle">Every date the book pages give, on one line of time. Each entry opens its book.</p>`,
        ...d.bands.map((band, i) => far(i, band.name, `<ol>\n${d.entries.filter((e) => e.band === band.id).map(row).join("\n")}\n</ol>`)),
      ]),
    };
  },
  // The Bible atlas: every place the book pages place, A to Z, with each book's
  // own sentence about it and the chapters that book names
  // (client/public/bible/explore/atlas.json, built from the book pages).
  "/study/atlas": async () => {
    const d = readJsonSafe("client/public/bible/explore/atlas.json");
    if (!d?.places?.length) return null;
    const books = new Map(d.books.map((b) => [b.slug, b]));
    const refHref = (slug, r) => { const m = r.match(/^(\d+):(\d+)/); return m ? `/study/bible/${slug}/${m[1]}#v${m[2]}` : `/study/bible/${slug}`; };
    const place = (p) => `<li id="${escapeHtml(p.id)}"><h2>${escapeHtml(p.name)}</h2>\n${p.books.map((b) => {
      const name = books.get(b.slug)?.name ?? b.slug;
      return `<p><a href="/study/bible/${b.slug}"><strong>${escapeHtml(name)}.</strong></a> ${escapeHtml(b.line)} ${b.refs.map((r) => `<a href="${refHref(b.slug, r)}">${escapeHtml(`${b.slug === "psalms" ? "Psalm" : name} ${r}`)}</a>`).join(", ")}</p>`;
    }).join("\n")}</li>`;
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>The Bible atlas</h1>`,
        `<p class="pre-subtitle">Every place the book pages put on a map. Choose one to see the books and chapters that name it.</p>`,
        `<ul>\n${d.places.map(place).join("\n")}\n</ul>`,
      ]),
    };
  },
  // Key words of the Bible: every word the book pages explain, A to Z, with
  // each book's own explanation (client/public/bible/explore/words.json).
  "/study/words": async () => {
    const d = readJsonSafe("client/public/bible/explore/words.json");
    if (!d?.words?.length) return null;
    const books = new Map(d.books.map((b) => [b.slug, b]));
    const word = (w) => `<li id="${escapeHtml(w.id)}"><h2>${escapeHtml(w.word)}</h2>\n${w.entries.map((e) => `<p>${escapeHtml(e.line)} <a href="/study/bible/${e.book}">${escapeHtml(books.get(e.book)?.name ?? e.book)}</a></p>`).join("\n")}</li>`;
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>Key words of the Bible</h1>`,
        `<p class="pre-subtitle">The words the book pages stop to explain, in one list. Search it, or go by language.</p>`,
        ...Array.from({ length: Math.ceil(d.words.length / 60) }, (_, k) => `<ul${k ? ' class="pre-far"' : ""}>\n${d.words.slice(k * 60, k * 60 + 60).map(word).join("\n")}\n</ul>`),
      ]),
    };
  },
  // Hard passages: every passage the book pages list as hard, book by book,
  // each with the link to the chapter where its note faces the question, and
  // the way to Find Help first (client/public/bible/explore/hard-passages.json).
  "/study/hard-passages": async () => {
    const d = readJsonSafe("client/public/bible/explore/hard-passages.json");
    if (!d?.books?.length) return null;
    const help = catalogEntries().find((e) => e.href === "/help");
    const book = (b, i) => far(i, b.name, `<ul>\n${b.items.map((h) => `<li><a href="/study/bible/${b.slug}/${h.ch}#v${h.v}">${escapeHtml(`${b.slug === "psalms" ? "Psalm" : b.name} ${h.ref}`)}</a>: ${escapeHtml(h.line)}</li>`).join("\n")}\n</ul>`);
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>Hard passages</h1>`,
        `<p class="pre-subtitle">The places where readers stop and ask. Each one opens the chapter where its note faces the question.</p>`,
        // The notes' own care lines, whole, with Find Help in them made the link (the page does the same).
        ...(d.care?.length ? d.care.map((c) => `<p>${escapeHtml(c).replace("Find Help", `<a href="/help">Find Help</a>`)}</p>`) : [help ? `<p><a href="/help">${escapeHtml(help.title)}</a>: ${escapeHtml(help.blurb)}</p>` : ""]),
        ...d.books.map(book),
      ]),
    };
  },
  // The 66 books at a glance: every book's own outline, part by part, each
  // part with its title, its range, its summary and the chapter it opens
  // (client/public/bible/explore/books-at-a-glance.json).
  "/study/books-at-a-glance": async () => {
    const d = readJsonSafe("client/public/bible/explore/books-at-a-glance.json");
    if (!d?.books?.length) return null;
    const open = (b, range) => {
      const cv = range.match(/^(\d+):(\d+)/);
      if (cv) return `/study/bible/${b.slug}/${cv[1]}${+cv[2] > 1 ? `#v${cv[2]}` : ""}`;
      const first = parseInt(range, 10) || 1;
      return b.chapters === 1 ? `/study/bible/${b.slug}/1#v${first}` : `/study/bible/${b.slug}/${first}`;
    };
    const book = (b, i) => far(i, b.name, `<ol>\n${b.parts.map((p) => `<li><a href="${open(b, p.range)}"><strong>${escapeHtml(p.title)}</strong></a> (${escapeHtml(`${b.name} ${p.range.replace(/-/g, "\u2013")}`)}). ${escapeHtml(p.summary)}</li>`).join("\n")}\n</ol>`);
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>The 66 books at a glance</h1>`,
        `<p class="pre-subtitle">Every book drawn as one band, part by part. Choose a part to open its chapter.</p>`,
        ...d.books.map(book),
      ]),
    };
  },
  // Bible films: the film library. Every live narrated film by its series,
  // each linked to the page it sits on (client/src/data/
  // narrated-film-library.json, written by scripts/build-narrated-films.mjs).
  "/study/films": async () => {
    const d = readJsonSafe("client/src/data/narrated-film-library.json");
    if (!d?.films?.length) return null;
    const bySlug = new Map(d.films.map((f) => [f.slug, f]));
    const mins = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const series = (s) => {
      const mine = s.films.map((slug) => bySlug.get(slug)).filter(Boolean);
      return mine.length
        ? `<h2>${escapeHtml(s.name)}</h2>\n<p>${escapeHtml(s.line)}</p>\n<ul>\n${mine.map((f) => `<li><a href="${f.page}">${escapeHtml(f.title)}</a> (${mins(f.seconds)})</li>`).join("\n")}\n</ul>`
        : "";
    };
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>Bible films</h1>`,
        `<p class="pre-subtitle">${escapeHtml(`${d.films.length} short films on the Bible's story, its books, what Christians believe and the questions people ask. Search them, or choose a series. Every word is written under each film.`)}</p>`,
        ...d.series.map(series).filter(Boolean),
        // The two series that are not narrated films (scripts/build-shorts.mjs): the films remade from
        // James's essays and sermons, each on its own watch page, and the one-minute answers, each on its question page.
        ...(() => {
          const r = readJsonSafe("client/src/data/remakes.json")?.remakes ?? [];
          const sh = readJsonSafe("client/src/data/shorts.json");
          const out = [];
          if (r.length) out.push(`<h2>From James's essays and sermons</h2>\n<ul>\n${r.map((f) => `<li><a href="/study/films/watch/${f.slug}">${escapeHtml(f.title)}</a> (${mins(f.seconds)})</li>`).join("\n")}\n</ul>`);
          if (sh?.shorts?.length)
            out.push(
              `<h2>One-minute answers</h2>`,
              ...sh.areas.map((a) => `<h3>${escapeHtml(a.title)}</h3>\n<ul>\n${sh.shorts.filter((x) => x.page.split("/")[2] === a.slug).map((x) => `<li><a href="${x.page}">${escapeHtml(x.hookTitle)}</a></li>`).join("\n")}\n</ul>`),
            );
          return out;
        })(),
      ]),
    };
  },
  // Where to start in every book: each book's key chapters, each with the
  // book's own reason and the link that opens the chapter
  // (client/public/bible/explore/key-chapters.json).
  "/study/key-chapters": async () => {
    const d = readJsonSafe("client/public/bible/explore/key-chapters.json");
    if (!d?.books?.length) return null;
    const book = (b, i) => far(i < 4 ? 0 : i, b.name, `<ul>\n${b.chapters.map((c) => `<li><a href="/study/bible/${b.slug}/${c.ch}">${escapeHtml(`${b.slug === "psalms" ? "Psalm" : b.name} ${c.ch}`)}</a>: ${escapeHtml(c.why)}</li>`).join("\n")}\n</ul>`);
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>Where to start in every book</h1>`,
        `<p class="pre-subtitle">The key chapters of all 66 books, each with its book's own reason. Choose one to open it.</p>`,
        ...d.books.map(book),
      ]),
    };
  },
  // Themes of the Bible: every theme the book pages name, A to Z, each with
  // each book's own paragraph and the link to the book
  // (client/public/bible/explore/themes.json).
  "/study/themes": async () => {
    const d = readJsonSafe("client/public/bible/explore/themes.json");
    if (!d?.themes?.length) return null;
    const books = new Map(d.books.map((b) => [b.slug, b]));
    const theme = (t) => `<li id="${escapeHtml(t.id)}"><h2>${escapeHtml(t.title)}</h2>\n${t.entries.map((e) => `<p><a href="/study/bible/${e.book}"><strong>${escapeHtml(books.get(e.book)?.name ?? e.book)}.</strong></a> ${escapeHtml(e.body)}</p>`).join("\n")}</li>`;
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>Themes of the Bible</h1>`,
        `<p class="pre-subtitle">Every theme the book pages name, each in its own book's words. Search them, or go by letter.</p>`,
        ...Array.from({ length: Math.ceil(d.themes.length / 30) }, (_, k) => `<ul${k ? ' class="pre-far"' : ""}>\n${d.themes.slice(k * 30, k * 30 + 30).map(theme).join("\n")}\n</ul>`),
      ]),
    };
  },
  // Study a Bible word: the finder, with the counts the word index holds
  // (client/public/bible/words/index.json). A word's own page is found from
  // here; it is not prerendered (some 17,000 of them).
  "/study/word": async () => {
    const d = readJsonSafe("client/public/bible/words/index.json");
    if (!d?.words) return null;
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>Study a Bible word</h1>`,
        `<p class="pre-subtitle">Look up a Hebrew or Greek word: its dictionary entry, the books that use it, and its verses.</p>`,
        `<p>${escapeHtml(`${d.words.H.toLocaleString("en-US")} Hebrew and Aramaic words and ${d.words.G.toLocaleString("en-US")} Greek words, every one the Study Bible's text uses.`)}</p>`,
        `<p>Find a word by its English meaning, its transliteration or its Strong's number. Each has its dictionary entry, the books that use it and its verses.</p>`,
        `<p>Not sure which word? <a href="/study/words">Key words of the Bible</a> lists the words the book pages explain.</p>`,
      ]),
    };
  },
  // Follow a verse through the Bible: the verses the most other verses link
  // to, with their words and counts, as places to start
  // (client/public/bible/xref/examples.json, counted from the chapter files).
  "/study/cross-references": async () => {
    const d = readJsonSafe("client/public/bible/xref/examples.json");
    const books = readJsonSafe("client/public/bible/books.json");
    if (!d?.examples?.length || !books) return null;
    const label = (ref) => {
      const [code, c, v] = ref.split(".");
      const b = books.find((x) => x.code === code);
      return b ? `${b.slug === "psalms" ? "Psalm" : b.name} ${c}:${v}` : ref;
    };
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>Follow a verse through the Bible</h1>`,
        `<p class="pre-subtitle">Choose a verse and see the verses the Study Bible links from it, book by book.</p>`,
        `<p>${escapeHtml(`${d.links.toLocaleString("en-US")} links between verses, from ${d.verses.toLocaleString("en-US")} verses.`)}</p>`,
        `<p>${escapeHtml(`Name a verse, or start from one of these: the ${d.examples.length} verses the most other verses link to, by the Study Bible's own count.`)}</p>`,
        `<ol>\n${d.examples.map((x) => `<li><a href="/study/cross-references?ref=${escapeHtml(x.ref)}"><strong>${escapeHtml(label(x.ref))}</strong></a> ${escapeHtml(x.t)} ${x.into} verses link to it.</li>`).join("\n")}\n</ol>`,
      ]),
    };
  },
  // Paul's travels: every trip's places in order with what happened there and
  // its Acts reference, then the churches and the letters written to them
  // (client/public/explorer/travels.json; places named as the Acts book page
  // names them, client/public/bible/notes/acts/intro.json).
  "/study/explorer/pauls-travels": async () => {
    const t = readJsonSafe("client/public/explorer/travels.json");
    const intro = readJsonSafe("client/public/bible/notes/acts/intro.json");
    if (!t?.trips?.length || !intro) return null;
    const names = new Map();
    for (const m of intro.teaching.map) for (const p of m.places || []) if (!names.has(p.id)) names.set(p.id, p.name);
    const trip = (tr) =>
      sec(`${tr.name} (${tr.range})`, `<p>${escapeHtml(tr.line)}</p><ol>${tr.steps.map((st) => `<li><strong>${escapeHtml(st.name ?? names.get(st.place) ?? st.place)}.</strong> ${escapeHtml(st.text)} (${escapeHtml(st.ref)})</li>`).join("")}</ol>`);
    const church = (c) =>
      `<li><strong>${escapeHtml(c.name)}.</strong> ${escapeHtml(c.text)} (${escapeHtml(c.ref)})${c.letters.map((l) => ` <a href="/study/bible/${escapeHtml(l.book)}">${escapeHtml(l.name)}</a>: ${escapeHtml(l.note)}`).join("")}</li>`;
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study/explorer">Bible Explorer</a></p>`,
        `<h1>Paul's travels</h1>`,
        `<p class="pre-subtitle">${escapeHtml(t.intro)}</p>`,
        `<p>${escapeHtml(t.routeNote)}</p>`,
        ...t.trips.map(trip),
        sec("Churches and letters", `<p>${escapeHtml(t.churchesIntro)}</p><ol>${t.churches.map(church).join("")}</ol><p>${escapeHtml(t.churchesNote)}</p>`),
        `<p><a href="/study/explorer">The whole map</a></p>`,
      ]),
    };
  },
  // Abraham's road: every part's places in order with what happened there and
  // its Genesis reference (client/public/explorer/abrahams-road.json; places
  // named as the Genesis book page names them, or as the road renames them).
  "/study/explorer/abrahams-road": async () => {
    const r = readJsonSafe("client/public/explorer/abrahams-road.json");
    const intro = readJsonSafe("client/public/bible/notes/genesis/intro.json");
    if (!r?.parts?.length || !intro) return null;
    const names = new Map();
    for (const m of intro.teaching.map) for (const p of m.places || []) if (!names.has(p.id)) names.set(p.id, (r.names || {})[p.id] ?? p.name);
    const part = (pt) =>
      sec(`${pt.name} (${pt.range})`, `<p>${escapeHtml(pt.line)}</p><ol>${pt.steps.map((st) => `<li><strong>${escapeHtml(st.name ?? names.get(st.place) ?? st.place)}.</strong> ${escapeHtml(st.text)} (${escapeHtml(st.ref)})</li>`).join("")}</ol>`);
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study/explorer">Bible Explorer</a></p>`,
        `<h1>Abraham's road</h1>`,
        `<p class="pre-subtitle">${escapeHtml(r.intro)}</p>`,
        `<p>${escapeHtml(r.routeNote)}</p>`,
        ...r.parts.map(part),
        `<p><a href="/study/explorer/abraham">Stop 3: Abraham and the Promise</a></p>`,
        `<p><a href="/study/explorer">The whole map</a></p>`,
      ]),
    };
  },
  // The Bible Explorer: every stop on the map with its line for younger and
  // older readers (client/public/explorer/index.json); a finished stop links
  // its own page, one still being drawn is named without a link.
  "/study/explorer": async () => {
    const d = readJsonSafe("client/public/explorer/index.json");
    if (!d?.stops?.length) return null;
    const stop = (st) => {
      const name = st.status === "finished" ? `<a href="/study/explorer/${escapeHtml(st.slug)}">${escapeHtml(st.title)}</a>` : escapeHtml(st.title);
      return `<li><h3>${st.n}. ${name}</h3><p>${escapeHtml(st.summary.younger)}</p><p>${escapeHtml(st.summary.older)}</p>${st.status === "finished" ? "" : "<p>This stop is being drawn.</p>"}</li>`;
    };
    const thread = (d.threads || []).find((t) => t.status === "finished");
    const cards = (d.cards || []).filter((c) => c.status === "finished");
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/study">Bible</a></p>`,
        `<h1>Bible Explorer</h1>`,
        // At the lede's size: as a subtitle it came within a few pixels of the real lede, which then won the largest paint.
        `<p class="pre-lede">The whole Bible as one story, on one map, for ages 7 to 16. Follow the road from the garden to the city.</p>`,
        sec("The map", `<ol>\n${d.stops.map(stop).join("\n")}\n</ol>`),
        thread ? sec(`A thread through the whole Bible: ${thread.name}`, `<p>${escapeHtml(thread.line.older)}</p>`) : "",
        (d.filmGroups || []).length
          ? sec(
              "Watch and learn",
              (d.filmGroups || [])
                .map((g) => {
                  const mine = (d.films || []).filter((f) => f.group === g.id);
                  const item = (f) => (f.status === "finished" ? `<li><a href="/study/explorer/watch/${escapeHtml(f.slug)}">${escapeHtml(f.title)}</a>: ${escapeHtml(f.line?.older ?? "")}</li>` : `<li>${escapeHtml(f.title)} (coming)</li>`);
                  return `<h3>${escapeHtml(g.name)}</h3><p>${escapeHtml(g.line)}</p><ul>${mine.map(item).join("")}</ul>`;
                })
                .join("\n")
            )
          : "",
        cards.length ? sec("Why we believe", cards.map((c) => `<h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.statement.older)}</p>`).join("\n")) : "",
      ]),
    };
  },
  // The history door: the ages, the course, the longer essays, the rooms.
  "/theology/history": async (title) => historyDoorBody(title),
  // Every person, A to Z, with years, role and place, under their own anchor.
  "/theology/history/people": async () => {
    const d = readJsonSafe("client/public/theology/church-history-figures.json");
    const figures = ((d && d.figures) || []).slice().sort((a, b) => a.name.replace(/^The\s+/i, "").localeCompare(b.name.replace(/^The\s+/i, "")));
    if (!figures.length) return null;
    const id = (n) => `person-${n.toLowerCase().replace(/,.*$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`;
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/theology/history">History</a></p>`,
        `<h1>People of church history</h1>`,
        `<ul>\n${figures.map((f) => `<li id="${escapeHtml(id(f.name))}"><h2>${escapeHtml(f.name)}</h2><p>${escapeHtml(f.dates)}. ${escapeHtml(f.role)}${f.place ? `, ${escapeHtml(f.place)}` : ""}.</p><p>${escapeHtml(f.summary)}</p><p><strong>Why they matter.</strong> ${escapeHtml(f.whyTheyMatter)}</p></li>`).join("\n")}\n</ul>`,
      ]),
    };
  },
  // The Academy: its head as the page sets it (pages/academy/Academy.tsx),
  // then the road's five levels with their programs, and the programs beside
  // the road, each with who it is for and what it gives, from
  // client/public/academy/programs.json; and the unaccredited notice (lib/academy.ts).
  "/academy": async () => {
    const d = readJsonSafe("client/public/academy/programs.json");
    if (!d?.programs?.length || !d?.levels?.length) return null;
    const { UNACCREDITED = "" } = await loadTs("client/src/lib/academy.ts");
    const card = (p) => `<li><h4><a href="/academy/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h4><p>${escapeHtml(p.reader)}</p><p>${escapeHtml(p.outcome)}</p></li>`;
    const levels = d.levels.map((l) => {
      const programs = d.programs.filter((p) => !p.beside && p.level === l.n).map(card).join("\n");
      return `<li id="level-${l.n}"><p class="pre-eyebrow">Level ${l.n}</p><h3>${escapeHtml(l.title)}</h3><p>${escapeHtml(l.line)}</p>${programs ? `<ul>\n${programs}\n</ul>` : ""}</li>`;
    }).join("\n");
    const beside = d.programs.filter((p) => p.beside).map(card).join("\n");
    // Each program as schema.org's Course, from programs.json: its title, what it gives, its page.
    const courses = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: d.programs.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Course",
          name: p.title,
          description: p.outcome,
          url: `${SITE_URL}/academy/${p.slug}`,
          provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
          isAccessibleForFree: true,
          inLanguage: "en",
        },
      })),
    };
    return {
      schemas: [courses],
      html: article([
        `<p class="pre-eyebrow"><a href="/tracks">Academy</a></p>`,
        `<h1>The LiveWell Academy</h1>`,
        `<p class="pre-lede">From first opening the Bible to understanding it whole, knowing what we believe and why, and being able to explain it to others. Free, at your own pace, a session of about ten minutes at a time.</p>`,
        sec("Begin where you are", `<p>The levels run in order, from the first questions to a faith you can explain to someone else. Start with the first program that fits you. Not sure Christianity is true? Begin at the very start. Already following Jesus? Begin with the Bible's story, at level two.</p>\n<ol>\n${levels}\n</ol>`),
        beside ? sec("For teenagers, and for families", `<ul>\n${beside}\n</ul>`) : "",
        UNACCREDITED ? `<p>${escapeHtml(UNACCREDITED)}</p>` : "",
      ]),
    };
  },
  // For skeptics: Test the Case, the first questions, the eight-week plan.
  "/skeptics": async () => {
    const answers = await loadAnswers();
    const { ARGUMENT_CASES = [] } = await loadTs("client/src/data/argumentCases.ts");
    const { QUESTION_GROUPS = [] } = await loadTs("client/src/data/questionGroups.ts");
    const track = readJsonSafe("client/public/tracks/skeptical.json");
    const first = QUESTION_GROUPS.filter((g) => g.id === "true").flatMap((g) => g.answers)
      .map((s) => answers.find((a) => a.slug === s)).filter(Boolean);
    return {
      html: article([
        `<p class="pre-eyebrow"><a href="/topics">Questions</a></p>`,
        `<h1>For skeptics</h1>`,
        `<p class="pre-lede">Weigh the case at your own pace. Push back anywhere.</p>`,
        `<p><a href="/tools/test-the-case">Start with the first question</a></p>`,
        track?.title ? `<p><a href="/tracks/skeptical">Or take the ${track.sessions.length}-session path: ${escapeHtml(track.title)}</a></p>` : "",
        sec("Test the Case", `<ul>\n${ARGUMENT_CASES.map((c) => `<li><a href="/tools/test-the-case?case=${escapeHtml(c.slug)}">${escapeHtml(c.title)}</a></li>`).join("\n")}\n</ul>`),
        sec("The first questions", `<ul>\n${first.map((a) => `<li><a href="/answers/${escapeHtml(a.slug)}">${escapeHtml(a.question)}</a></li>`).join("\n")}\n</ul>`),
        sec("Take longer", `<ul>\n<li><a href="/plans/skeptic">Eight Weeks for the Curious Skeptic</a></li>\n<li><a href="/topics">Hard questions</a></li>\n</ul>`),
      ]),
    };
  },
  // Every catechism question with its answers and its verse.
  "/family/catechism": async (title) => {
    const list = readJsonSafe("client/public/family-catechism.json");
    if (!Array.isArray(list) || !list.length) return null;
    const out = [`<h1>${escapeHtml(title)}</h1>`];
    let part = null;
    for (const q of list) {
      if (q.part && q.part !== part) {
        part = q.part;
        out.push(`<h2>${escapeHtml(part)}</h2>`);
      }
      out.push([
        `<h3>${escapeHtml(`${q.number}. ${q.question}`)}</h3>`,
        q.kidsAnswer ? `<p><strong>${escapeHtml(q.kidsAnswer)}</strong></p>` : "",
        q.answer ? `<p>${escapeHtml(q.answer)}</p>` : "",
        q.scriptureText ? `<blockquote>${escapeHtml(q.scriptureText)} <strong>${escapeHtml(q.scripture ?? "")}</strong></blockquote>` : "",
      ].filter(Boolean).join("\n"));
    }
    return { html: article(out) };
  },
  // Each reading plan with every day's passage and prompt.
  "/family/reading-plans": async (title) => {
    const plans = readJsonSafe("client/public/family-reading-plans.json");
    if (!Array.isArray(plans) || !plans.length) return null;
    const out = [`<h1>${escapeHtml(title)}</h1>`];
    for (const plan of plans) {
      out.push(`<h2>${escapeHtml(plan.title)}</h2>`);
      if (plan.description) out.push(`<p>${escapeHtml(plan.description)}</p>`);
      const meta = [plan.audience, plan.length].filter(Boolean).join(" · ");
      if (meta) out.push(`<p>${escapeHtml(meta)}</p>`);
      const days = (plan.days ?? []).map((d) => `<li><strong>${escapeHtml(d.passage ?? "")}</strong>. ${escapeHtml(d.prompt ?? "")}</li>`).join("\n");
      if (days) out.push(`<ol>\n${days}\n</ol>`);
    }
    return { html: article(out) };
  },
};

/** A static route's own body and structured data, when it has one. */
const NATION_PAGES = readJsonSafe("client/src/data/nation-pages.json") ?? [];

async function pageBody(routePath, title) {
  const make = PAGE_BODIES[routePath];
  // A page whose words live in its own component: the text the app itself
  // renders there (scripts/lib/prerender-ssr.mjs), read once in main().
  if (!make) {
    if (!SSR_BODIES[routePath]) return null;
    // A press book's page opens on its cover: ask for it with the HTML.
    const cover = /^\/books\/([a-z-]+)$/.exec(routePath)?.[1];
    const file = cover && `/covers/press/${cover}`;
    const headExtra = file && fs.existsSync(path.join(process.cwd(), `client/public${file}-400.webp`))
      ? `<link rel="preload" as="image" fetchpriority="high" imagesrcset="${file}-400.webp 400w, ${file}-800.webp 800w" imagesizes="(max-width: 640px) 260px, 320px" />`
      : undefined;
    return { html: article([SSR_BODIES[routePath]]), headExtra };
  }
  try { return await make(title); } catch { return null; }
}

/**
 * The pages whose words are written in their own components, not in a data
 * file: About, the books, Study, Support, Subscribe, Contact, Find James and
 * every tool. Their held text is the app's own render (prerender-ssr.mjs), so
 * it cannot drift from the page. A page that did not render whole is left
 * without text, as before, and listed when the script runs.
 */
let SSR_BODIES = {};

// ---------------------------------------------------------------------------
// Structured data read from the site's own data (the audit of 2026-12-02).
// Nothing here is invented: no ISBN, no date a data file does not hold.

/** "PT1M25S" from 85 seconds. */
const isoDuration = (n) => `PT${Math.floor(n / 60) ? `${Math.floor(n / 60)}M` : ""}${n % 60}S`;

/**
 * A film as schema.org's VideoObject, from its own data. Its uploadDate is the
 * day it went on the site (client/src/data/film-dates.json, read from the
 * project's history by scripts/build-film-dates.mjs, never typed).
 */
function videoSchema({ name, description, thumbnail, seconds, contentUrl, url, uploadDate }) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
    description,
    thumbnailUrl: [thumbnail],
    ...(uploadDate ? { uploadDate } : {}),
    ...(seconds ? { duration: isoDuration(seconds) } : {}),
    contentUrl,
    url,
    inLanguage: "en",
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };
}

/** Each page that shows a narrated film, and the film's VideoObject (client/src/data/narrated-films.json, its line from the film library). */
let FILM_SCHEMAS = null;
function filmSchemas() {
  if (FILM_SCHEMAS) return FILM_SCHEMAS;
  FILM_SCHEMAS = new Map();
  const films = readJsonSafe("client/src/data/narrated-films.json")?.films ?? [];
  const dates = readJsonSafe("client/src/data/film-dates.json")?.films ?? {};
  const lines = new Map((readJsonSafe("client/src/data/narrated-film-library.json")?.films ?? []).map((f) => [f.slug, f.line]));
  for (const f of films) {
    if (!f.page || !f.video || !f.poster || !f.title) continue;
    const description = lines.get(f.slug) || f.lines?.[0]?.text;
    if (!description) continue;
    const page = f.page.split("#")[0];
    const list = FILM_SCHEMAS.get(page) ?? [];
    list.push(videoSchema({ name: f.title, description, thumbnail: f.poster, seconds: f.seconds, contentUrl: f.video, url: `${SITE_URL}${page}#film`, uploadDate: dates[f.slug] }));
    FILM_SCHEMAS.set(page, list);
  }
  return FILM_SCHEMAS;
}

/** A book on the shelf (client/src/lib/bookShelf.ts) as schema.org's Book, an ebook by James Bell. */
let BOOK_SCHEMAS = null;
const EBOOK_CRUMBS = new Map();
async function loadBookSchemas() {
  const { PRESS_BOOKS = {}, pressBookSchema } = await loadTs("client/src/lib/pressBooks.ts");
  BOOK_SCHEMAS = new Map(Object.values(PRESS_BOOKS).map((b) => [`/books/${b.slug}`, pressBookSchema(b)]));
  // The ebooks for sale, with the price their own page shows.
  const { SHELF_ITEMS = [] } = await loadTs("client/src/lib/shelfItems.ts");
  const { ebookSchema } = await loadTs("client/src/lib/ebookSchema.ts");
  for (const b of SHELF_ITEMS) {
    if (!b.page?.startsWith("/books/") || BOOK_SCHEMAS.has(b.page)) continue;
    const [book, crumbs] = ebookSchema(b.folder);
    BOOK_SCHEMAS.set(b.page, book);
    EBOOK_CRUMBS.set(b.page, crumbs);
  }
}

/**
 * The hub pages' breadcrumbs, from where the catalogue puts each one
 * (client/src/lib/pagePlace.ts trailFor, the line over the page's title).
 */
const HUB_PATHS = ["/study", "/topics", "/skeptics", "/family", "/tools", "/academy", "/books", "/downloads", "/help", "/writing"];
let HUB_CRUMBS = new Map();
async function loadHubCrumbs() {
  const { trailFor } = await loadTs("client/src/lib/pagePlace.ts");
  const { nameForHref } = await loadTs("client/src/lib/siteCatalog.ts");
  const { BOOK_SHELF = [] } = await loadTs("client/src/lib/bookShelf.ts");
  const own = { "/academy": "The LiveWell Academy" };
  HUB_CRUMBS = new Map(EBOOK_CRUMBS);
  for (const p of [...HUB_PATHS, ...BOOK_SHELF.map((b) => b.href)]) {
    const t = trailFor?.(p);
    const name = own[p] ?? BOOK_SHELF.find((b) => b.href === p)?.title ?? nameForHref?.(p);
    if (!name) continue;
    const crumbs = [{ name: "Home", path: "" }];
    if (t?.door && t.door.href !== p) crumbs.push({ name: t.door.name, path: t.door.href });
    if (t?.room && t.room.href !== p && !t.room.href.includes("#")) crumbs.push({ name: t.room.name, path: t.room.href });
    crumbs.push({ name, path: p });
    HUB_CRUMBS.set(p, breadcrumbSchema(crumbs));
  }
}

/** The subject a page belongs to, when the site has a main page for it (client/src/data/topic-clusters.json). */
let CLUSTER_BY_PAGE = null;
function clusterOf(routePath) {
  if (!CLUSTER_BY_PAGE) {
    const clusters = readJsonSafe("client/src/data/topic-clusters.json")?.clusters ?? [];
    CLUSTER_BY_PAGE = new Map(clusters.flatMap((c) => c.pages.map((p) => [p, c])));
  }
  return CLUSTER_BY_PAGE.get(routePath);
}

/** A page's head with the structured data its address calls for, each type once. */
function withRouteSchemas(head, routePath) {
  const p = routePath || "/";
  const has = (type) => head.includes(`"@type":"${type}"`);
  const add = [
    ...(has("VideoObject") ? [] : filmSchemas().get(p) ?? []),
    ...(BOOK_SCHEMAS?.get(p) && !has("Book") ? [BOOK_SCHEMAS.get(p)] : []),
    ...(HUB_CRUMBS.get(p) && !has("BreadcrumbList") ? [HUB_CRUMBS.get(p)] : []),
  ];
  return add.length ? `${head}\n    ${add.map((x) => `<script type="application/ld+json">${escapeJson(x)}</script>`).join("\n    ")}` : head;
}
async function ssrPaths() {
  // Every tool page, those folded into another tool too (they still answer at their own address).
  const { TOOL_LIST = [] } = await loadTs("client/src/lib/toolsList.ts");
  const shelf = (await loadTs("client/src/lib/bookShelf.ts")).BOOK_SHELF ?? [];
  const tools = TOOL_LIST.map((t) => t.href).filter((h) => typeof h === "string" && /^\/tools\/[a-z0-9-]+$/.test(h));
  const componentPages = [
    "/speaking", "/app", "/privacy", "/terms", "/accessibility", "/diagnostic", "/assessments",
    "/life/assessment", "/start/quiz", "/theology/how-to-use", "/theology/which-view",
    // /tools/theology-quiz, /disruption/consistency, /study/bible/doctrines,
    // /study/bible/guides and /study/bible/story wait on data, so a server
    // render has no text. Their bodies are PAGE_BODIES in prerender-libraries.mjs.
    "/compare/baptist-vs-methodist", "/compare/calvinism-vs-arminianism", "/compare/catholic-vs-protestant",
    "/compare/evangelical-vs-mainline", "/compare/liturgical-vs-contemporary", "/compare/orthodox-vs-catholic",
    "/theology/compare",
    "/explore/bible", "/explore/theology", "/explore/history", "/explore/apologetics",
    "/explore/culture", "/explore/questions", "/explore/living", "/explore/church",
    "/study/bible/search",
    "/books/blind-spots-kit", "/books/blind-spots-kit/sample",
    // The ebooks for sale, each on its own page (components/EbookPage.tsx).
    "/books/deconstruction-of-faith", "/books/the-reliability-of-scripture", "/books/raising-believers",
    "/books/critical-race-theory-biblical", "/books/bible-and-homosexuality", "/books/bible-and-transgender-identity",
    "/studyguides", "/study-guides", "/books/reviews",
    "/resources", "/justice/timeline", "/justice/witnesses", "/disruption/witnesses",
    "/theology/passage", "/resources/hard-issues-series", "/nation/policy", "/nation/scorecard",
    "/theology/glossary", "/theology/creeds", "/theology/traditions",
  ];
  return [...new Set(["/about", "/books", ...shelf.map((b) => b.href), "/books/the-end-of-christian-america", "/study", "/support", "/subscribe", "/contact", "/connect", ...tools, ...componentPages])].filter((p) => !PAGE_BODIES[p]);
}

function readJsonSafe(rel) {
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), rel), "utf8")); }
  catch { return null; }
}

/** The sales catalog, bundles first, for the study-guide hub body. */
function storefrontListing(href) {
  const d = readJsonSafe("client/src/data/storefront-catalog-verified.json");
  const bundles = (d && d.bundles) || [];
  const items = (d && d.items) || [];
  return [
    ...bundles.map((b) => ({
      title: b.title,
      href: `${href}#${b.slug}`,
      blurb: `Individual PDF $${b.recommendedPriceUsd}. Church or team license $${b.churchLicensePriceUsd}.`,
    })),
    ...items.map((item) => ({
      title: item.title,
      // The 68 five-session guides have a page of their own; the rest open here.
      href: item.category === "LiveWell 5-Session Study Guide" ? `/studyguides/${item.slug}` : href,
      blurb: item.subtitle || "",
    })),
  ];
}

function familyDevotionLinks() {
  const index = readJsonSafe("client/public/family/index.json");
  return (index?.devotions ?? []).map((d) => ({ title: d.title, href: `/family/devotions/${d.id}`, blurb: d.description || "" }));
}

function hubListingHtml(routePath, { heading = true } = {}) {
  const cfg = HUB_LISTINGS[routePath];
  if (!cfg) return "";
  let items;
  try { items = cfg.load(); } catch { return ""; }
  if (!items || !items.length) return "";
  const rows = items.slice(0, cfg.cap).map((it) => {
    // A row whose line the real page sets as a card's description (dek) keeps
    // it whole, at the card's size: the card's own, painted when the page
    // arrives, was the larger paint (/tracks, 2026-11-25).
    const blurb = !it.blurb ? "" : it.dek ? `<p class="pre-dek">${escapeHtml(it.blurb)}</p>` : `<p>${escapeHtml(String(it.blurb).slice(0, 160))}</p>`;
    return `<li><a href="${escapeHtml(it.href)}">${escapeHtml(it.title)}</a>${blurb}</li>`;
  }).join("\n");
  // The page's one h1, as the live page has.
  const top = heading ? `<h1>${escapeHtml(cfg.label)}</h1>\n` : "";
  return `${top}<nav aria-label="${escapeHtml(cfg.label)}"><ul>\n${rows}\n</ul></nav>`;
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeJson(s) {
  // For inline <script type="application/ld+json"> safety, prevent </script>
  // and HTML comment sequences from breaking out.
  return JSON.stringify(s).replace(/</g, "\\u003c");
}

// A search description of about 155 characters: a longer one is cut back to
// its last whole sentence that fits, or to a whole word with an ellipsis.
// Mirrors capDescription in client/src/components/SEOMeta.tsx.
function capDescription(text, max = 155) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max + 1);
  const end = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "));
  if (end >= 60) return t.slice(0, end + 1);
  return `${t.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}\u2026`;
}

// Build the head block for one route. Returns string of <meta>/<link>/<script>.
const SEARCH_DESCRIPTIONS = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "client/src/lib/searchDescriptions.json"), "utf8"));
function buildHead({ title, description: rawDescription, url, image, type, publishedDate, modifiedDate, schemas = [], noindex = false }) {
  // Brand-once, mirroring SEOMeta.tsx.
  const wholeTitle = String(title).trim();
  const bareTitle = wholeTitle.length > 65 ? wholeTitle.replace(/ \| LiveWell$/, "") : wholeTitle;
  const fullTitle =
    bareTitle.includes("James Bell") || bareTitle.includes("LiveWell") || bareTitle.length > 54
      ? bareTitle
      : `${bareTitle} | ${TITLE_SUFFIX}`;
  const description = capDescription(SEARCH_DESCRIPTIONS[String(url).replace(SITE_URL, "")] ?? rawDescription);
  // A page with no card of its own shares under its own title, never the bare
  // site name (799 pages did, until 2026-12-24).
  const card = image || ogImageUrl(bareTitle);
  const lines = [
    `<title>${escapeHtml(fullTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="author" content="${escapeHtml(AUTHOR_NAME)}" />`,
    // Retired essays (off the shelf) say noindex in the head itself: crawlers
    // that never run JS see only this file, not the SPA's SEOMeta.
    noindex
      ? `<meta name="robots" content="noindex, follow" />`
      : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
  ];
  if (GOOGLE_VERIFICATION) lines.push(`<meta name="google-site-verification" content="${escapeHtml(GOOGLE_VERIFICATION)}" />`);
  if (BING_VERIFICATION) lines.push(`<meta name="msvalidate.01" content="${escapeHtml(BING_VERIFICATION)}" />`);
  lines.push(
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:image" content="${escapeHtml(card)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(card)}" />`
  );
  if (publishedDate) lines.push(`<meta property="article:published_time" content="${escapeHtml(publishedDate)}" />`);
  if (modifiedDate) lines.push(`<meta property="article:modified_time" content="${escapeHtml(modifiedDate)}" />`);
  if (type === "article") lines.push(`<meta property="article:author" content="${escapeHtml(AUTHOR_NAME)}" />`);
  for (const s of schemas) {
    lines.push(`<script type="application/ld+json">${escapeJson(s)}</script>`);
  }
  return lines.join("\n    ");
}

// Replace the SPA's head with route-specific tags. Keeps charset, viewport,
// preconnect, font links, favicon, and the boot <script> intact.
function rewriteIndexHtml(template, routeHead) {
  // Strip the existing <title>, og:*, twitter:*, canonical, description,
  // and the legacy Organization JSON-LD. Leave everything else.
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, "");
  html = html.replace(/<meta\s+name="description"[\s\S]*?>/gi, "");
  html = html.replace(/<meta\s+name="author"[\s\S]*?>/gi, "");
  // buildHead always writes the route's own robots tag; drop the shell's, or
  // a retired essay's noindex would sit beside the shell's "index, follow".
  html = html.replace(/<meta\s+name="robots"[\s\S]*?>/gi, "");
  html = html.replace(/<link\s+rel="canonical"[\s\S]*?>/gi, "");
  html = html.replace(/<meta\s+property="og:[^"]+"[\s\S]*?>/gi, "");
  html = html.replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?>/gi, "");
  html = html.replace(/<meta\s+property="article:[^"]+"[\s\S]*?>/gi, "");
  html = html.replace(
    /<script\s+type="application\/ld\+json"[\s\S]*?<\/script>/gi,
    ""
  );
  // Insert the route-specific head right before </head>
  html = html.replace("</head>", `    ${routeHead}\n  </head>`);
  return html;
}

const HOME_HERO_MARKER = /\s*<!--\s*prerender:home-hero[\s\S]*?-->/;

/**
 * The front page's hero, as static HTML, from the same constants Home.tsx
 * renders (client/src/lib/positioning.ts) and the same classes (index.css,
 * .home-hero*), so the two cannot drift and React's mount moves nothing.
 *
 * Why: on the home page the largest contentful paint is the hero text. As a
 * SPA it only existed after the JS bundle downloaded and ran, which under a
 * throttled mobile connection put LCP near four seconds against a 90-score
 * budget. Painting it from the HTML, inside the existing static shell, moves
 * the largest paint to the first paint. main.tsx waits for that paint to be
 * recorded before React replaces it (lib/static-hero.ts). The hero is words
 * first (James, 2026-12-01): the headline, the sentence and Find; beside them
 * (under them on a phone) the welcome film's card and the empty frame Plate I
 * fills; then the three steps, tonight's slot and the roads. No photograph.
 */
function positioningString(name) {
  const src = fs.readFileSync(
    path.join(REPO_ROOT, "client/src/lib/positioning.ts"),
    "utf8"
  );
  const m = src.match(
    new RegExp(`export const ${name}\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"`)
  );
  return m ? m[1].replace(/\\"/g, '"') : "";
}

let welcomeArt = "";
function homeHeroHtml() {
  const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  // A dash keeps to the word before it, as in Home.tsx.
  const headline = positioningString("HOME_HEADLINE").replace(/ \u2014/g, "\u00A0\u2014");
  const word = positioningString("HOME_LINKED_WORD");
  const href = positioningString("HOME_LINKED_HREF");
  // The need, before the headline, in the welcome film's opening words, as in Home.tsx.
  const line = positioningString("HOME_LINE");
  if (!headline) return "";
  // "believe" in the headline opens the page that explains it, as in Home.tsx.
  const [before, after] = word && href && headline.includes(word) ? headline.split(word) : [headline, null];
  const lines = after?.split(". ").map((part, i, parts) => `<span>${i ? " " : ""}${esc(part)}${i < parts.length - 1 ? "." : ""}</span>`).join("");
  const title = after === null ? esc(headline) : `${esc(before)}<a href="${esc(href)}">${esc(word)}</a>${lines}`;
  // Find works before the app runs: a plain GET to /search. Plate I's frame is
  // here, empty, at the size the drawing fills when React mounts.
  const label = "Look up a passage or ask a question";
  // Tonight's line arrives with the app into a slot of the same height (Home.tsx):
  // a script in the head of "/" (homeSlotScript, below) writes the line's own words
  // into it, unseen, as the parser inserts it, on the nights an ordinary line's room
  // would not fit them (lib/home-tonight-slot.mjs). No script sits inside the hero:
  // the parser waits at a script for the stylesheet and may paint what it has, and on
  // a phone that painted the words before Plate I, which then pushed them down. Under
  // the slot, the choices of /start as one
  // row of chips, as Home draws them (pages/home/roadChips.ts): a road opens on /start,
  // a reader's page opens itself.
  const start = readJsonSafe("client/src/lib/startRoad.json") || {};
  const choice = new Map([
    ...(start.roads || []).map((r) => [r.id, { chip: r.chip, href: `/start#${r.id}` }]),
    ...(start.pages || []).map((p) => [p.id, { chip: p.chip, href: p.href }]),
  ]);
  const chips = (start.order || (start.roads || []).map((r) => r.id))
    .map((id) => choice.get(id))
    .filter(Boolean)
    .map((c) => `<li><a class="home-road" href="${esc(c.href)}">${esc(c.chip)}</a></li>`)
    .join("");
  const roads = chips
    ? `
              <nav class="home-roads" aria-labelledby="home-roads-label"><p id="home-roads-label" class="home-roads__label">Start where you are</p><ul class="home-roads__list">${chips}</ul></nav>`
    : "";
  return `
        <section class="home-hero">
          <div class="home-hero__inner">
            <div class="home-hero__side">${homeFilmHtml(esc)}
              <figure class="lw-frame-fig home-hero__art"><div class="lw-frame"><div class="lw-frame__in">${welcomeArt}</div></div><figcaption class="lw-cap"><span>Plate I</span><span>The road</span></figcaption></figure>
            </div>
            <div class="home-hero__words">
              <p class="welcome-label">Theology for everyday life</p>
${line ? `
              <p class="home-hero__line">${esc(line)}</p>` : ""}
              <h1 class="home-hero__title">${title}</h1>
              <a class="btn home-hero__go" href="/start">Find where to begin</a>
              <form role="search" class="home-find" action="/search" method="get" aria-label="${label}">
                <div class="home-find__row">
                  <input class="home-find__input" type="search" name="q" autocomplete="off" placeholder="John 3:16, or your question" aria-label="${label}">
                  <button type="submit" class="home-find__go" aria-label="Find"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></button>
                </div>
              </form>
            </div>
            <div class="home-hero__more">${homeStepsHtml(esc)}
              <div class="home-tonight home-tonight--slot" aria-hidden="true"></div>${roads}
            </div>
          </div>
        </section>`;
}

/** "1 minute 12 seconds", as lengthLabel in components/NarratedFilmBody.tsx says it. */
function filmLength(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const mins = m ? `${m} minute${m === 1 ? "" : "s"}` : "";
  const secs = s ? `${s} second${s === 1 ? "" : "s"}` : "";
  return [mins, secs].filter(Boolean).join(" ");
}

/**
 * The welcome film beside the static hero's words, as pages/home/HomeIntro.tsx
 * first draws it (the card under its play button, the note, the Captions
 * switch as a device that has never chosen sees it, the words), from
 * client/src/data/site-intro.json, so the swap to React moves nothing. The
 * card before the film is type, not a picture: the hero carries no image
 * (lib/static-hero.ts). The button does nothing until the app mounts; a tap
 * mounts it at once.
 */
function homeFilmHtml(esc) {
  const intro = readJsonSafe("client/src/data/site-intro.json");
  if (!intro || !intro.video) return "";
  const label = filmLength(intro.seconds);
  const note = `${label} · Computer-generated narration`;
  const words = (intro.lines || []).map((l) => `<li>${esc(l)}</li>`).join("");
  return `
          <div class="home-film" data-home-intro>
            <div class="home-film__frame"><button type="button" class="home-film__play" aria-label="${esc(`Play the welcome: ${intro.title} (${label})`)}"><span class="home-film__card" aria-hidden="true"><span class="home-film__kicker">Start here</span><span class="home-film__title">${esc(intro.title)}</span><span class="home-film__sub">The whole site in two minutes</span><span class="home-film__pill"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z"/></svg>Play the welcome</span></span></button></div>
            <div class="home-film__under"><p class="home-film__note">${esc(note)}</p><button type="button" class="home-film__cc" aria-pressed="false"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="14" x="3" y="5" rx="2" ry="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/></svg>Captions<span class="home-film__cc-state" aria-hidden="true">Off</span></button><details class="home-film__words"><summary>Read transcript</summary><ol>${words}</ol></details></div>
          </div>`;
}

/**
 * The three steps under the headline, as pages/home/HomeSteps.tsx draws them:
 * client/src/data/home-steps.json, each room's name and address read from the
 * catalogue (client/src/lib/siteCatalog.ts), so a page keeps one name.
 */
function homeStepsHtml(esc) {
  const steps = readJsonSafe("client/src/data/home-steps.json");
  if (!Array.isArray(steps) || !steps.length) return "";
  const catalog = fs.readFileSync(path.join(REPO_ROOT, "client/src/lib/siteCatalog.ts"), "utf8");
  const items = steps.map((s, i) => {
    const m = catalog.match(new RegExp(`id: "${s.room.replace(/\./g, "\\.")}", name: "([^"]+)", line: "([^"]*)", href: "([^"]+)"`));
    if (!m) throw new Error(`home-steps.json: no room "${s.room}" in siteCatalog.ts`);
    // The drawing's ground, empty at its full size: HomeSteps draws the plate into it when the app starts.
    const art = `<span class="hero-step__art lw-ground lw-ground--${["blue", "olive", "clay"][i] || "blue"}" aria-hidden="true"></span>`;
    const key = ["know", "why", "live"][i] || "know";
    const line = m[2] ? `<span class="hero-step__l">${esc(m[2])}</span>` : "";
    return `<li data-step="${key}"><a href="${esc(m[3])}" class="hero-step">${art}<span class="hero-step__n" aria-hidden="true">${i + 1}</span><span class="hero-step__body"><span class="hero-step__t">${esc(s.step)}</span><span class="hero-step__r">${esc(m[1])}</span>${line}</span></a></li>`;
  });
  return `
              <ol class="hero-steps">${items.join("")}</ol>`;
}

/**
 * The script that fills the static hero's tonight slot with the words Home's
 * line will say tonight, unseen, so the slot holds their room
 * (lib/home-tonight-slot.mjs). It goes early in the head of "/", before the
 * stylesheet (withSlotScript), never inside the hero (see homeHeroHtml).
 */
function homeSlotScript() {
  return slotScript(slotData(REPO_ROOT));
}

/**
 * The page's own code, preloaded from its prerendered HTML.
 *
 * Every page but Home is a lazy chunk (React.lazy in App.tsx). The browser
 * only learned a chapter page needed StudyBible-<hash>.js after the entry
 * bundle had downloaded and run, and "One moment." was what showed while it
 * fetched. The route table says which page component an address renders and
 * Vite names the chunk after the component's file, so the prerendered HTML
 * can ask for that chunk, and the chunks it imports, at once.
 */
let routeChunks = null;
function loadRouteChunks() {
  const app = fs.readFileSync(path.join(REPO_ROOT, "client/src/App.tsx"), "utf8");
  const fileOf = new Map();
  for (const m of app.matchAll(/const\s+(\w+)\s*=\s*lazy\(\s*\(\)\s*=>\s*import\("([^"]+)"\)/g)) {
    fileOf.set(m[1], path.basename(m[2]));
  }
  const routes = [];
  for (const m of app.matchAll(/<Route\s+path="([^"]+)"\s+component=\{(\w+)\}/g)) {
    const file = fileOf.get(m[2]);
    if (!file) continue;
    const pattern = m[1]
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/:\w+\*/g, ".*")
      .replace(/:\w+/g, "[^/]+");
    routes.push({ re: new RegExp(`^${pattern}$`), file });
  }
  let assets = [];
  try { assets = fs.readdirSync(path.join(DIST_DIR, "assets")).filter((f) => f.endsWith(".js")); } catch { /* no build */ }
  return { routes, assets, cache: new Map() };
}

function chunkPreloads(routePath, template) {
  routeChunks ??= loadRouteChunks();
  const hit = routeChunks.routes.find((r) => r.re.test(routePath || "/"));
  if (!hit) return "";
  if (routeChunks.cache.has(hit.file)) return routeChunks.cache.get(hit.file);
  let html = "";
  // "<File>-<hash>.js": the hash is eight URL-safe characters with no dot.
  const own = routeChunks.assets.filter((f) => new RegExp(`^${hit.file}-[A-Za-z0-9_-]{8}\\.js$`).test(f));
  if (own.length === 1) {
    let code = "";
    try { code = fs.readFileSync(path.join(DIST_DIR, "assets", own[0]), "utf8"); } catch { /* skip */ }
    const names = [own[0]];
    for (const m of code.matchAll(/(?:from|import)"\.\/([^"]+\.js)"/g)) {
      if (!names.includes(m[1])) names.push(m[1]);
    }
    html = names
      // The entry and the React vendor file are already in the shell's head.
      .filter((n) => !template.includes(`/assets/${n}`))
      .map((n) => `<link rel="modulepreload" crossorigin href="/assets/${n}">`)
      .join("\n    ");
  }
  routeChunks.cache.set(hit.file, html);
  return html;
}

/**
 * The app shell for an address Vercel does not know. Served as dist/public/404.html
 * with status 404. No home hero, no canonical, noindex. The sentence is in the
 * HTML so a crawler sees it; the app then draws the same NotFound screen.
 */
function write404(template) {
  let html = template.replace(
    HOME_HERO_MARKER,
    `\n        <p class="nf__title">There is no page here.</p>\n        <p class="nf__text">The address may have changed, or the link was wrong.</p>`,
  );
  html = html.replace(/<title>[\s\S]*?<\/title>/gi, "");
  html = html.replace(/<meta\s+name="description"[\s\S]*?>/gi, "");
  html = html.replace(/<meta\s+name="robots"[\s\S]*?>/gi, "");
  html = html.replace(/<link\s+rel="canonical"[\s\S]*?>/gi, "");
  html = html.replace(/<meta\s+property="og:[^"]+"[\s\S]*?>/gi, "");
  html = html.replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?>/gi, "");
  html = html.replace(/<meta\s+property="article:[^"]+"[\s\S]*?>/gi, "");
  html = html.replace(/<script\s+type="application\/ld\+json"[\s\S]*?<\/script>/gi, "");
  const head = [
    "<title>Page not found | LiveWell</title>",
    '<meta name="description" content="There is no page at this address." />',
    '<meta name="robots" content="noindex,follow" />',
  ].join("\n    ");
  html = html.replace("</head>", `    ${head}\n  </head>`);
  html = withShellFooter(html);
  fs.writeFileSync(path.join(DIST_DIR, "404.html"), html);
  console.log("[prerender] wrote 404.html");
}

let LIVE_SHELF = null;
function liveShelf() {
  LIVE_SHELF ??= loadEssayShelf(REPO_ROOT).liveEssays();
  return LIVE_SHELF;
}

function visibleCrumbs(head) {
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  for (const match of String(head ?? "").matchAll(re)) {
    let json;
    try { json = JSON.parse(match[1].replace(/\\u003c/g, "<")); } catch { continue; }
    if (json["@type"] !== "BreadcrumbList") continue;
    const lis = (json.itemListElement || []).map((it) => {
      const item = typeof it.item === "string" ? it.item : "";
      const href = item.replace(SITE_URL, "") || "/";
      return `<li><a href="${escapeHtml(href)}">${escapeHtml(it.name)}</a></li>`;
    }).join("");
    if (!lis) return "";
    return `<nav aria-label="Breadcrumb"><ol>${lis}</ol></nav>`;
  }
  return "";
}

function withShellFooter(html) {
  if (html.includes("lw-shell-foot")) return html;
  if (html.includes("prerender:shell-foot")) return html.replace(/\s*<!--\s*prerender:shell-foot\s*-->/, `\n${SHELL_FOOTER}`);
  return html.replace(/(<div id="lw-shell"\b[^>]*>[\s\S]*)\n(\s*)<\/div>/, `$1\n${SHELL_FOOTER}\n$2</div>`);
}

/** Pages whose own top is laid out differently get the same top while they load. */
const HELD_KIND = [
  [/^\/help\/[^/]+$/, " prerender-content--care"],
  [/^\/questions\/[^/]+\/[^/]+$/, " prerender-content--question"],
  [/^\/(how-tos|resources\/creeds)\/[^/]+$/, " prerender-content--serif"],
];

function writeRoute(template, route, head, bodyHtml = "") {
  const isHome = route.path === "" || route.path === "/";
  const target = isHome
    ? path.join(DIST_DIR, "index.html")
    : path.join(DIST_DIR, route.path.replace(/^\//, ""), "index.html");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  // Not on a page whose held text opens on a picture (the first cover on
  // /downloads): a picture is the page's largest paint, and Lighthouse counts
  // every file fetched before it is drawn. Preloaded from the head, the page's
  // own code (two dozen files) arrived first and was counted, 600 ms of a phone's
  // largest paint; the app fetches it when it starts, behind the held page.
  const opensOnPicture = /<img\b[^>]*\bfetchpriority="high"/.test(bodyHtml);
  const preloads = isHome || opensOnPicture ? "" : chunkPreloads(route.path, template);
  // The structured data a page carries by its address, whichever writer made
  // it: a narrated film's VideoObject, a book's Book, a hub's breadcrumbs.
  head = withRouteSchemas(head, route.path);
  // A page on a subject the site covers on many pages names the main one,
  // as the page itself does at its end (client/src/data/topic-clusters.json).
  const crumbs = visibleCrumbs(head);
  if (bodyHtml && crumbs && !bodyHtml.includes('<nav aria-label="Breadcrumb">')) bodyHtml = `${crumbs}\n${bodyHtml}`;
  const cluster = clusterOf(route.path);
  if (bodyHtml && cluster) bodyHtml = `${bodyHtml}\n<p>The main page on ${escapeHtml(cluster.name)}: <a href="${escapeHtml(cluster.main)}">${escapeHtml(cluster.title)}</a></p>`;
  let html = rewriteIndexHtml(template, preloads ? `${head}\n    ${preloads}` : head);
  // The front page's head also carries the script that fills the hero's tonight slot, early (homeSlotScript).
  if (isHome) html = withSlotScript(html, homeSlotScript());
  // The page's own text goes inside the static shell, under the masthead, in
  // the site's own type (.prerender-content in index.css). A crawler, a link
  // preview and a browser with scripts blocked read it there. For everyone
  // else it is the first thing on screen, and main.tsx keeps it there until
  // the real page has its content (lib/prerender-hold.ts), so a reader on a
  // phone never watches the text vanish behind "One moment."
  // At the reading size (.prerender-content--read) where the shell stays in
  // place: the real page sets its text larger than the old 17px, and a larger
  // paragraph painted when it arrived became the page's largest paint again.
  const inPlace = !isHome;
  const body = bodyHtml ? `\n        <div class="prerender-content${inPlace ? " prerender-content--read" : ""}${/^\/writing\/[^/]+$/.test(route.path) ? " prerender-content--essay" : ""}${HELD_KIND.find(([re]) => re.test(route.path))?.[1] ?? ""}">\n${bodyHtml}\n        </div>` : "";
  // The static hero paints from the HTML on the front page only; every other
  // route drops the marker so a deep link never flashes the home hero.
  if (HOME_HERO_MARKER.test(html)) {
    html = html.replace(HOME_HERO_MARKER, () => (isHome ? homeHeroHtml() : "") + body);
  } else if (body) {
    html = html.replace('<div id="root">', () => `<div id="root">${body}`);
  }
  if (body && !isHome) html = shellBeforeRoot(html);
  html = withShellFooter(html);
  fs.writeFileSync(target, html);
  return target;
}

/**
 * A page with its own text has its shell (masthead and text) before #root,
 * not inside it, so main.tsx never has to lift it out of React's way
 * (lib/prerender-hold.ts). Lifted out when the app started, the text was
 * painted a second time, and the browser counted that second paint, after
 * the app's code had run, as the page's largest; Lighthouse then counted the
 * whole app's code before it: a largest paint of 4 s on a phone for text
 * that was on screen at 1 s. In place from the start, nothing is painted
 * twice. The self-heal script in index.html still finds #lw-shell by its id.
 */
function shellBeforeRoot(html) {
  const open = '<div id="root">';
  const at = html.indexOf(open);
  const shellAt = html.indexOf('<div id="lw-shell"', at);
  const rootClose = html.lastIndexOf("</div>", html.indexOf("</body>"));
  if (at < 0 || shellAt < 0 || rootClose < shellAt) return html;
  const shell = html.slice(shellAt, rootClose).trimEnd();
  return `${html.slice(0, at)}${shell}\n    ${open}</div>${html.slice(rootClose + "</div>".length)}`;
}

/**
 * The Study Bible (client/public/bible/*): every book, every chapter, the
 * eleven acts of the story, and the doctrine pages are param routes, so the
 * route-table pass cannot reach them. Each gets its own head and, for
 * crawlers, its introduction or study notes and (for a chapter) the Berean
 * Standard Bible text as plain HTML. The client replaces #root on mount.
 */
let CHAPTER_HEAD = null;
function prerenderStudyBible(template) {
  const BIBLE = path.join(REPO_ROOT, "client/public/bible");
  const read = (rel) => { try { return JSON.parse(fs.readFileSync(path.join(BIBLE, rel), "utf8")); } catch { return null; } };
  const books = read("books.json");
  if (!books) return 0;
  const story = read("story.json");
  const doctrines = read("doctrines.json")?.doctrines ?? [];
  const index = read("notes-index.json") ?? { titles: {}, doctrines: {} };
  let storyline = [];
  try { storyline = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "client/public/theology/biblical-theology-storyline.json"), "utf8")).acts; } catch { /* acts keep their ids */ }
  const para = (t) => String(t ?? "").split(/\n\s*\n/).filter(Boolean).map((x) => `<p>${escapeHtml(x)}</p>`).join("\n");
  const section = (h, body) => (body ? `<section><h2>${escapeHtml(h)}</h2>\n${body}</section>` : "");
  const root = { name: "The Study Bible", path: "/study/bible" };
  const trim = (t, n = 158) => { const x = String(t ?? "").replace(/\s+/g, " ").trim(); return x.length > n ? `${x.slice(0, n - 1).replace(/\s+\S*$/, "")}…` : x; };
  // "Psalm 23", not "Psalms 23": one psalm takes the singular.
  const chName = (bk) => (bk.slug === "psalms" ? "Psalm" : bk.name);
  const titleOf = (slug, c) => index.titles?.[slug]?.[c - 1] ?? null;
  let n = 0;
  const emit = (routePath, title, description, crumbs, body, type = "website", extraSchema = null) => {
    const url = `${SITE_URL}${routePath}`;
    const schemas = [breadcrumbSchema([{ name: "Home", path: "" }, ...crumbs]), ...(extraSchema ? [extraSchema] : [])];
    const head = buildHead({ title, description, url, image: ogImageUrl(title), type, schemas });
    writeRoute(template, { path: routePath }, head, `<article>\n${body}\n</article>`);
    n++;
  };

  for (const b of books) {
    const intro = read(`notes/${b.slug}/intro.json`);
    const chapters = Array.from({ length: b.chapters }, (_, i) => i + 1)
      .map((c) => `<li><a href="/study/bible/${b.slug}/${c}">${escapeHtml(`${chName(b)} ${c}`)}${titleOf(b.slug, c) ? `: ${escapeHtml(titleOf(b.slug, c))}` : ""}</a></li>`)
      .join("\n");
    const bookBody = [
      `<h1>${escapeHtml(b.name)}</h1>`,
      intro ? `<p>${escapeHtml(intro.tagline)}</p>` : "",
      intro ? section("What this book is", para(intro.overview)) : "",
      intro ? section("How it is built", `<ol>${intro.structure.map((x) => `<li><strong>${escapeHtml(`${b.name} ${x.range}: ${x.title}`)}</strong>. ${escapeHtml(x.summary)}</li>`).join("\n")}</ol>`) : "",
      section("The chapters", `<ol>\n${chapters}\n</ol>`),
      // A book with a teaching introduction (Mark first) shows it, in plain words, before the fuller notes.
      ...(intro?.teaching?.parts ?? []).map((t) => section(t.h, para(t.body))),
      intro ? section("Who wrote it", para(intro.author)) : "",
      intro ? section("When", para(intro.date)) : "",
      intro ? section("The world it was written in", para(intro.setting)) : "",
      intro ? section("Why it was written", para(intro.purpose)) : "",
      intro ? section("Where it sits in the story", para(intro.story)) : "",
      intro ? section(b.testament === "OT" ? "How it points to Christ" : "What it shows of Christ", para(intro.christ)) : "",
      intro ? section("Themes to follow", intro.themes.map((t) => `<h3>${escapeHtml(t.title)}</h3><p>${escapeHtml(t.body)}</p>`).join("\n")) : "",
      intro ? section("How to read it well", para(intro.reading)) : "",
      intro?.text ? section(`The text of ${b.name}`, para(intro.text)) : "",
      intro?.reception ? section(`How ${b.name} has been read`, para(intro.reception)) : "",
      intro?.furtherReading?.length ? section("Further reading", `<ul>${intro.furtherReading.map((r) => `<li>${escapeHtml(`${r.author}, ${r.title}${r.series ? ` (${r.series}${r.year ? `, ${r.year}` : ""})` : r.year ? ` (${r.year})` : ""}. ${r.note}`)}</li>`).join("")}</ul>`) : "",
    ].join("\n");
    emit(
      `/study/bible/${b.slug}`,
      intro ? `${b.name}: Introduction, Outline, and Study Notes` : `${b.name}: Study Notes, Hebrew and Greek`,
      intro ? trim(intro.tagline) : `Every chapter of ${b.name} with study notes and the original language beneath every word.`,
      [root, { name: b.name, path: `/study/bible/${b.slug}` }],
      bookBody
    );

    for (let c = 1; c <= b.chapters; c++) {
      const note = read(`notes/${b.slug}/${c}.json`);
      const vnotes = read(`notes/${b.slug}/verses/${c}.json`)?.verses ?? [];
      const text = read(`ch/${b.slug}/${c}.json`);
      // One running block with the verse numbers raised, as the reader shows it.
      const verses = (text?.verses ?? []).filter((v) => v.t).map((v) => `<sup>${v.v}</sup>${escapeHtml(v.t)}`).join("\n");
      const lang = b.testament === "OT" ? "Hebrew" : "Greek";
      const body = [
        `<h1>${escapeHtml(`${chName(b)} ${c}`)}${note ? `: ${escapeHtml(note.title)}` : ""}</h1>`,
        note ? `<p>${escapeHtml(note.summary)}</p>` : "",
        note ? keyQuestionsHtml(note, `${chName(b)} ${c}`) : "",
        verses ? section(`${chName(b)} ${c} (Berean Standard Bible)`, `<p>\n${verses}\n</p>`) : "",
        note ? section("Where we are in the story", para(note.story)) : "",
        note ? section("The historical setting", para(note.historical)) : "",
        note ? section("The world behind the text", para(note.cultural)) : "",
        note ? section("How the chapter is built", `${para(note.literary)}\n<ol>${note.outline.map((o) => `<li>${escapeHtml(`${c}:${o.v} ${o.t}`)}</li>`).join("")}</ol>`) : "",
        note ? section("What it teaches", note.doctrines.map((d) => `<p><a href="/study/bible/doctrines/${escapeHtml(d.id)}">${escapeHtml(doctrines.find((x) => x.id === d.id)?.name ?? d.id)}</a>. ${escapeHtml(d.note)}</p>`).join("\n")) : "",
        note ? section(`Key ${lang} words`, note.words.map((w) => `<p>${escapeHtml(w.note)}</p>`).join("\n")) : "",
        vnotes.length ? section("Verse by verse", vnotes.map((e) => [
          `<h3>${escapeHtml(`${chName(b)} ${c}:${e.v}`)}</h3>`,
          para(e.context),
          e.grammar ? `<h4>The ${lang}</h4>\n${para(e.grammar)}` : "",
          e.history ? `<h4>Background</h4>\n${para(e.history)}` : "",
          (e.theology ?? []).map((t) => `<p><a href="/study/bible/doctrines/${escapeHtml(t.id)}">${escapeHtml(doctrines.find((x) => x.id === t.id)?.name ?? t.id)}</a>. ${escapeHtml(t.note)}</p>`).join("\n"),
          e.text ? `<h4>The text</h4>\n${para(e.text)}` : "",
          ...["ot", "nt"].flatMap((k) => (e[k] ?? []).map((x) => `<p><strong>${escapeHtml(x.ref)}</strong>. ${escapeHtml(x.note)}</p>`)),
        ].filter(Boolean).join("\n")).join("\n")) : "",
        note ? section(b.testament === "OT" ? "How it points to Christ" : "What it shows of Christ", para(note.christ)) : "",
        note?.interpretation ? section("How it has been read", para(note.interpretation)) : "",
        note?.text ? section("The text and translations", para(note.text)) : "",
        ...(note?.hard == null ? [] : Array.isArray(note.hard) ? note.hard : [note.hard]).map((h) => section("A hard question", `<p><em>${escapeHtml(h.q)}</em></p>\n${para(h.a)}`)),
        note?.teach ? section("For teaching and preaching", `<p><strong>${escapeHtml(note.teach.big)}</strong></p>\n<ol>${note.teach.outline.map((o) => `<li>${escapeHtml(`${c}:${o.v} ${o.t}`)}</li>`).join("")}</ol>\n${para(note.teach.pitfalls)}${note.teach.pastoral ? `\n${para(note.teach.pastoral)}` : ""}`) : "",
        note ? section("Questions for study or a group", `<ol>${(Array.isArray(note.questions) ? note.questions : [...note.questions.observe, ...note.questions.interpret, ...note.questions.apply]).map((q) => `<li>${escapeHtml(q)}</li>`).join("")}</ol>`) : "",
        `<nav><a href="/study/bible/${b.slug}">${escapeHtml(b.name)}</a>${c > 1 ? ` · <a href="/study/bible/${b.slug}/${c - 1}">${escapeHtml(`${chName(b)} ${c - 1}`)}</a>` : ""}${c < b.chapters ? ` · <a href="/study/bible/${b.slug}/${c + 1}">${escapeHtml(`${chName(b)} ${c + 1}`)}</a>` : ""}</nav>`,
      ].join("\n");
      emit(
        `/study/bible/${b.slug}/${c}`,
        // One rule with the page (client/src/lib/chapterHead.ts): within 60 characters, and no ellipsis.
        CHAPTER_HEAD.chapterSearchTitle(chName(b), c, note?.title),
        CHAPTER_HEAD.chapterSearchDescription(chName(b), c, note, lang),
        [root, { name: b.name, path: `/study/bible/${b.slug}` }, { name: `${chName(b)} ${c}`, path: `/study/bible/${b.slug}/${c}` }],
        body,
        "article",
        learningResourceSchema(
          `${chName(b)} ${c}${note?.title ? `: ${note.title}` : ""}`,
          `${SITE_URL}/study/bible/${b.slug}/${c}`,
          `${chName(b)} ${c}`,
        )
      );
    }
  }

  const bookName = (slug) => books.find((b) => b.slug === slug)?.name ?? slug;
  for (const act of story?.acts ?? []) {
    const line = storyline.find((l) => l.id === act.id) ?? {};
    const links = act.path.flatMap((r) => Array.from({ length: r.to - r.from + 1 }, (_, k) => r.from + k).map((c) =>
      `<li><a href="/study/bible/${r.book}/${c}">${escapeHtml(`${chName({ slug: r.book, name: bookName(r.book) })} ${c}`)}${titleOf(r.book, c) ? `: ${escapeHtml(titleOf(r.book, c))}` : ""}</a></li>`)).join("\n");
    emit(
      `/study/bible/story/${act.id}`,
      line.act ? `${line.title ?? act.id}: ${line.act.replace(/^Act /, "Part ")} of the Bible's Story` : `${line.title ?? act.id}: The Story of the Bible`,
      trim(line.turning ?? act.watch),
      [root, { name: "The Story of the Bible", path: "/study/bible/story" }, { name: line.title ?? act.id, path: `/study/bible/story/${act.id}` }],
      [`<h1>${escapeHtml(line.title ?? act.id)}</h1>`, `<p>${escapeHtml(act.dates)}</p>`, section("What happens", para(line.summary)), section("The world behind it", para(act.world)), section("What to watch for", para(act.watch)), section("Read it, chapter by chapter", `<ol>\n${links}\n</ol>`)].join("\n")
    );
  }

  for (const d of doctrines) {
    const keys = index.doctrines?.[d.id] ?? [];
    const st = read(`doctrines/${d.id}.json`);
    const studyBody = st ? [
      section("What it is", para(st.definition)),
      section("In the Old Testament", para(st.ot)),
      section("In the New Testament", para(st.nt)),
      section("Key texts", `<ol>${st.keyTexts.map((k) => `<li><strong>${escapeHtml(k.ref)}</strong>. ${escapeHtml(k.why)}</li>`).join("\n")}</ol>`),
      section("How the church has confessed it", para(st.history)),
      section("Where Christians differ", st.differ.map((x) => `<h3>${escapeHtml(x.view)}</h3>\n${para(x.body)}`).join("\n")),
      section("Misunderstandings the church has rejected", para(st.errors)),
      section("Why it matters", para(st.life)),
    ].join("\n") : "";
    const links = keys.map((k) => { const [slug, c] = k.split("/"); return `<li><a href="/study/bible/${slug}/${c}">${escapeHtml(`${chName({ slug, name: bookName(slug) })} ${c}`)}${titleOf(slug, +c) ? `: ${escapeHtml(titleOf(slug, +c))}` : ""}</a></li>`; }).join("\n");
    emit(
      `/study/bible/doctrines/${d.id}`,
      `${d.name}: What the Bible Teaches`,
      trim(d.summary),
      [root, { name: "The Doctrines of the Bible", path: "/study/bible/doctrines" }, { name: d.name, path: `/study/bible/doctrines/${d.id}` }],
      [`<h1>${escapeHtml(d.name)}</h1>`, para(d.summary), studyBody, links ? section("Chapters that teach it", `<ol>\n${links}\n</ol>`) : ""].join("\n")
    );
  }
  const gi = read("guides/index.json");
  for (const g of gi?.groups ?? [])
    for (const x of g.guides) {
      const gd = read(`guides/${x.id}.json`);
      if (!gd) continue;
      const body = [
        `<h1>${escapeHtml(gd.title)}</h1>`,
        `<p>${escapeHtml(gd.summary)}</p>`,
        ...gd.sections.map((s) => section(s.h, `${para(s.body)}${s.table ? `\n<table>${s.table.caption ? `<caption>${escapeHtml(s.table.caption)}</caption>` : ""}<tr>${s.table.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}</tr>${s.table.rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}</table>` : ""}`)),
      ].join("\n");
      emit(`/study/bible/guides/${x.id}`, gd.title, trim(gd.summary), [root, { name: "Guides", path: "/study/bible/guides" }, { name: gd.title, path: `/study/bible/guides/${x.id}` }], body, "article");
    }
  return n;
}

/**
 * A SELECT list of the wanted columns that the live table actually has, each
 * aliased to the name the code reads. Production's tables have drifted from
 * drizzle/schema.ts (no posts.coverImage, no posts.readingTimeMinutes), and a
 * single unknown column used to abort the whole database pass.
 */
async function selectList(conn, table, wanted) {
  const [cols] = await conn.query(`SHOW COLUMNS FROM \`${table}\``);
  const actual = new Map(cols.map((c) => [String(c.Field).toLowerCase(), String(c.Field)]));
  const missing = wanted.filter((c) => !actual.has(c.toLowerCase()));
  if (missing.length) console.warn(`[prerender] ${table} has no column(s): ${missing.join(", ")} (skipped)`);
  return wanted
    .filter((c) => actual.has(c.toLowerCase()))
    .map((c) => `\`${actual.get(c.toLowerCase())}\` AS \`${c}\``)
    .join(", ");
}

// ---------------------------------------------------------------------------
// The essay shelf (client/src/lib/shelf.json, read through scripts/lib/shelf.mjs).
// A public essay gets its full head and crawlable body, from its rewrite when
// one exists (client/public/essays/<slug>.json). A retired essay keeps its URL
// but its file says noindex and carries only the notice the SPA shows: title,
// one sentence, and the ways on. Static copies in api/index.ts's TAKEN_DOWN
// are never written (when-fear-rewrites-theology's AI draft among them).
const SHELF = loadEssayShelf(REPO_ROOT);
const TAKEN_DOWN = loadTakenDown(REPO_ROOT);

function writeRetiredEssay(template, { slug, title, pending }) {
  const url = `${SITE_URL}/writing/${slug}`;
  const sentence = pending ? PENDING_SENTENCE : RETIRED_SENTENCE;
  const head = buildHead({ title, description: sentence, url, type: "website", noindex: true });
  // The pending essay's own section, when that section has public essays
  // (the same rule as nearestSection in client/src/lib/shelf.ts).
  const own = pending ? SHELF.entries.get(slug) : null;
  const liveSections = new Set(SHELF.liveEssays().map((e) => e.section));
  const section = own && liveSections.has(own.section) ? SHELF.sections.find((x) => x.slug === own.section) : null;
  const links = [
    `<li><a href="/writing">Read the essays</a></li>`,
    section ? `<li><a href="/writing?section=${escapeHtml(section.slug)}">Go to ${escapeHtml(section.name)}</a></li>` : "",
    `<li><a href="/study/bible">Open the Study Bible</a></li>`,
    `<li><a href="/help">Find Help</a></li>`,
  ].filter(Boolean).join("\n");
  const body = `<article><h1>${escapeHtml(title)}</h1>\n<p>${escapeHtml(sentence)}</p>\n<ul>\n${links}\n</ul></article>`;
  writeRoute(template, { path: `/writing/${slug}` }, head, body);
}

/** Every skeptic-track stop is an essay on the public shelf (the SKEPTIC_TRACK_LIVE rule). */
function skepticTrackLive() {
  try {
    const src = fs.readFileSync(path.join(REPO_ROOT, "client/src/lib/skepticTrack.ts"), "utf8");
    const slugs = [...src.matchAll(/slug:\s*(?:"([^"]+)"|null)/g)].map((m) => m[1] ?? null);
    return slugs.length > 0 && slugs.every((slug) => slug !== null && SHELF.isPublic(slug));
  } catch {
    return false;
  }
}

/** A public essay with its rewrite applied, when one exists. */
function withRewrite(rec) {
  const rewrite = SHELF.overrideRecords.get(rec.slug);
  return rewrite
    ? { ...rec, title: rewrite.title, excerpt: rewrite.excerpt, body: rewrite.body, updatedAt: rewrite.updated }
    : rec;
}

async function loadDb() {
  if (!process.env.DATABASE_URL) return null;
  try {
    return await mysql.createConnection({
      uri: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: true },
    });
  } catch (err) {
    console.warn(`[prerender] DB unreachable (${err.message}) — static pages only`);
    return null;
  }
}

async function main() {
  installLibraries({ PAGE_BODIES, HUB_LISTINGS, escapeHtml, mdToHtml, article, readJson: readJsonSafe, root: REPO_ROOT });
  if (!fs.existsSync(DIST_DIR)) {
    console.warn(`[prerender] ${DIST_DIR} does not exist — run vite build first`);
    return;
  }
  const indexPath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(indexPath)) {
    console.warn(`[prerender] no index.html in dist; skipping`);
    return;
  }

  const template = fs.readFileSync(indexPath, "utf8");
  let wrote = 0;
  const boxMod = await loadTs("client/src/data/answerBoxes.ts");
  ANSWER_BOXES = boxMod.ANSWER_BOXES || {};
  console.log(`[prerender] ${Object.keys(ANSWER_BOXES).length} in-short answer boxes`);

  await loadBookSchemas();
  await loadHubCrumbs();
  const wanted = await ssrPaths();
  SSR_BODIES = await renderedBodies(REPO_ROOT, wanted, SITE_URL, (art) => { welcomeArt = art; });
  const missed = wanted.filter((p) => !SSR_BODIES[p]);
  console.log(`[prerender] ${Object.keys(SSR_BODIES).length} pages hold their own rendered text${missed.length ? `; without text: ${missed.join(", ")}` : ""}`);

  // Static pages
  // Support this work (/support) is written beside the curated pages, since
  // its noindex follows the giving switch (scripts/lib/giving.mjs) and a
  // conditional noindex cannot be read from the page's own SEOMeta.
  for (const page of [...STATIC_PAGES, SUPPORT_HEAD]) {
    const url = `${SITE_URL}${page.path}`;
    // The Christ-and-the-Nation pages (the flagship and the nation essays) get a
    // branded per-title Open Graph card, so a shared link unfurls as itself
    // rather than the generic default. Other static pages keep the default.
    const image =
      page.image ||
      (page.path.startsWith("/nation/") ? ogImageUrl(page.title, "Christ and the Nation") : undefined);
    const own = await pageBody(page.path, page.title);
    const box = answerBox(page.path);
    let nationLead = "";
    if (box && page.path.startsWith("/nation/")) {
      // The essay body already carries the one H1. Repeating it here left two
      // headings in the raw HTML, which crawlers treat as a broken page.
      const ownHtml = own?.html || "";
      if (/<h1\b/i.test(ownHtml)) {
        nationLead = inShortHtml(box);
      } else {
        const data = readJsonSafe(`client/public/nation/${page.path.slice("/nation/".length)}.json`);
        nationLead = article([
          data?.title ? `<h1>${escapeHtml(data.title)}</h1>` : "",
          data?.subtitle ? `<p class="pre-subtitle">${escapeHtml(data.subtitle)}</p>` : "",
          inShortHtml(box),
        ]);
      }
    }
    const head = buildHead({
      title: SEARCH_TITLES[page.path] || page.title,
      description: described(page.path, page.description),
      url,
      image,
      type: page.type,
      schemas: [...(page.schemas || []), ...(own?.schemas ?? [])],
      // The skeptic track says noindex while any stop is off the public shelf
      // (SKEPTIC_TRACK_LIVE in client/src/lib/skepticTrack.ts), as its page does.
      noindex: (page.path === "/skeptic-track" && !skepticTrackLive()) || (page.path === SUPPORT_HEAD.path && supportNoindex()),
    });
    // Previous and next, in the hub's order, as the page shows them (NationTurn.tsx).
    const nationAt = NATION_PAGES.findIndex((p) => p.href === page.path);
    const nationTurn = nationAt < 0 ? "" : `<nav aria-label="Previous and next in Christ and the nation"><ul>${[["Previous", NATION_PAGES[nationAt - 1]], ["Next", NATION_PAGES[nationAt + 1]]].filter(([, p]) => p).map(([l, p]) => `<li>${l}: <a href="${p.href}">${escapeHtml(p.title)}</a></li>`).join("")}</ul></nav>`;
    const pageHtml = [nationLead, own?.html || hubListingHtml(page.path), nationTurn].filter(Boolean).join("\n");
    writeRoute(template, page, own?.headExtra ? `${head}\n    ${own.headExtra}` : head, pageHtml);
    wrote++;
  }

  // File-driven library pages: read the generated manifests and emit a real
  // head (title, description, per-page OG image) for each, so the leadership
  // articles, context guides, life domains, formation topics, creeds, history
  // essays, and toolkits unfurl and index with their own title and image.
  const LIBRARY_SOURCES = [
    { file: "client/public/context/guides-index.json", key: "guides", route: "/resources/context/", ogPrefix: "resources-context", contentDir: "client/public/context/guides" },
    // The world portraits (/resources/context/world/:id), from the index
    // scripts/build-context-index.mjs writes. The title is the page's own
    // SEOMeta title; the body is the whole portrait (worldBody).
    { file: "client/public/context/worlds-index.json", key: "worlds", route: "/resources/context/world/", ogPrefix: "resources-context-world", slugField: "id", titleField: "seoTitle", preferTitleField: true, desc: "blurb", body: worldBody },
    { file: "client/public/life/domains-index.json", key: "domains", route: "/life/", ogPrefix: "life", contentDir: "client/public/life/domains" },
    { file: "client/public/creeds/documents-index.json", key: "documents", route: "/resources/creeds/", ogPrefix: "resources-creeds", bare: "byline", contentDir: "client/public/creeds/documents" },
    { file: "client/public/history/essays-index.json", key: "essays", route: "/theology/history/", ogPrefix: "theology-history", contentDir: "client/public/history/essays" },
    // The four families the sitemap already lists but the prerender didn't
    // (audit 02 #4): study-guide toolkits, Table studies, the How-To library,
    // and the read-online books.
    { file: "client/public/studyguides/index.json", key: "guides", route: "/studyguides/", ogPrefix: "studyguides", desc: "eyebrow", contentDir: "client/public/studyguides" },
    { file: "client/public/howtos/index.json", key: "articles", route: "/how-tos/", ogPrefix: "howtos", desc: "excerpt", bare: true, contentDir: "client/public/howtos/a" },
    { file: "client/public/plans/plans-index.json", key: "plans", route: "/plans/", ogPrefix: "plans", desc: "blurb", bare: true, contentDir: "client/public/plans" },
    // The contested-doctrine pages (/theology/doctrine/:slug) — manifest
    // from scripts/build-theology-index.mjs; subtitle is the description.
    { file: "client/public/theology/index.json", key: "docs", route: "/theology/doctrine/", ogPrefix: "theology-doctrine", desc: "subtitle", body: doctrineBody },
    // Sermon series for all 66 books of the Bible. The manifest keys the entry
    // by `id`/`name` (not slug/title), so map them; content files are arrays of
    // markdown sermons, so the body injects at full depth.
    // (The Prophetic Justice / Disruption per-topic pages are folded into the
    // essay shelf and 301 in vercel.json, so they get no head of their own.)
    // The 208 wisdom topics (/wisdom/:id). Manifest keys by id/label; the
    // framing is the description, and the title matches the page's own
    // "{label} — What the Bible Says" so scrapers see the same head.
    { file: "client/public/wisdom/topics.json", key: "topics", route: "/wisdom/", ogPrefix: "wisdom", slugField: "id", titleField: "label", desc: "framing", titleFn: (t, e) => { const label = e?.id === "caregiving" ? "Caregiving" : t; return /^(When|Why)\b/.test(label) ? `${label}: What the Bible Says` : `What the Bible Says About ${label}`; }, body: wisdomBody },
    // The 13 guided reading pathways (/pathways/:slug) and the 4 formation
    // guides (/leadership/guides/:slug). Both are param routes, so the route
    // table extractor skips them by design and only a manifest pass reaches
    // them; the sitemap has listed both families all along.
    { file: "client/public/pathways/index.json", route: "/pathways/", ogPrefix: "pathways", desc: "subtitle" },
    // Find Help care pages (/help/:slug) from the needs registry
    // (scripts/build-needs-index.mjs). Only needs with a written page are
    // routes; starter entries live on /help itself. The head carries the
    // search title, not the reader's-words H1, plus the FAQ as structured
    // data; registry and review fields stay out of the crawlable body.
    // The page's heading in the body is its own title, the reader's words the
    // loaded page shows (CarePage's H1), so the first paint and the page agree;
    // it once showed the search title and changed as the app arrived (the
    // walk's polish, 2026-11-23). The title is then left out of the prose.
    {
      file: "client/public/needs/index.json", key: "needs", route: "/help/", ogPrefix: "help", desc: "description",
      contentDir: "client/public/needs", titleField: "seoTitle", preferTitleField: true, faq: true,
      contentBody: careBody,
      filter: (e) => e.page === true,
      omitKeys: ["slug", "page", "rank", "title", "seoTitle", "description", "summary", "askedAs", "states", "sensitivity", "crisisTopics", "kit", "related", "slots", "sources", "reviewed"],
    },
    // A page per family devotion (/family/devotions/:id): the 72 weekly ones
    // and each day of the daily sets, from the family index
    // (scripts/build-family-index.mjs). The title matches the page's own
    // "{title}: A Family Devotion"; the description is the big idea, or the
    // opening of a daily reflection. The body is the devotion itself, read
    // from the file the index names for it (devotionBody).
    { file: "client/public/family/index.json", key: "devotions", route: "/family/devotions/", ogPrefix: "family-devotions", slugField: "id", desc: "description", titleTemplate: "{title}: A Family Devotion", body: devotionBody },
    // The topic pages (/topics/:slug), from the topics index
    // (scripts/build-topics-index.mjs). The title is the question, as the
    // page's own SEOMeta has it; the page file's prose (the short answer and
    // the lines under each part) is the crawlable body. The essay slots are
    // left out: which of them the page shows depends on the shelf (a lead not
    // public yet shows its stand-in), so the body never names an essay the
    // reader cannot open.
    {
      file: "client/public/topics/index.json", key: "pages", route: "/topics/", ogPrefix: "topics", desc: "description",
      contentDir: "client/public/topics",
      omitKeys: ["slug", "title", "description", "askedAs", "essay", "essayStandIn", "alsoEssays", "politics", "sensitive", "folds", "updated", "reviewed"],
    },
  ];
  let withBody = 0;
  for (const src of LIBRARY_SOURCES) {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, src.file), "utf8"));
    } catch { continue; }
    // Most manifests are `{ key: [...] }`; a couple (pathways) are a bare array.
    const entries = Array.isArray(data) ? data : data[src.key] || [];
    for (const e of entries) {
      if (src.filter && !src.filter(e)) continue;
      // Most manifests key by slug/title; a few (e.g. the whole-Bible sermons)
      // key by id/name, so allow a per-source field alias.
      const slug = e.slug || (src.slugField ? e[src.slugField] : undefined);
      const rawTitle = (src.preferTitleField && e[src.titleField]) || e.title || (src.titleField ? e[src.titleField] : undefined);
      if (!slug || !rawTitle) continue;
      const title = src.titleFn ? src.titleFn(rawTitle, e) : src.titleTemplate ? src.titleTemplate.replace(/\{title\}/g, rawTitle) : rawTitle;
      const url = `${SITE_URL}${src.route}${slug}`;
      const ogRel = `client/public/og/${src.ogPrefix}-${slug}.png`;
      const image = fs.existsSync(path.join(REPO_ROOT, ogRel))
        ? `${SITE_URL}/og/${src.ogPrefix}-${slug}.png`
        : undefined;
      const routePath = `${src.route}${slug}`.replace(/\/$/, "");
      const description = described(routePath, e[src.desc || "blurb"] || e.blurb || e.subtitle
        || (src.descTemplate ? src.descTemplate.replace(/\{title\}/g, title) : title));
      // Read the entry's full content file (when present) up front: the prose
      // injects into #root at full depth, and for books its chapter list also
      // feeds the Book schema below.
      let contentObj;
      if (src.contentDir) {
        const cf = path.join(REPO_ROOT, src.contentDir, `${slug}.json`);
        if (fs.existsSync(cf)) {
          try { contentObj = JSON.parse(fs.readFileSync(cf, "utf8")); }
          catch { /* leave head-only */ }
        }
      }
      const faqEntries = src.faq && Array.isArray(contentObj?.faq) ? contentObj.faq : [];
      if (contentObj && src.omitKeys) for (const k of src.omitKeys) delete contentObj[k];
      // Books get a subtitle-enriched <title> (matching the client SEOMeta) and
      // a Book JSON-LD carrying every chapter as a hasPart node, so search can
      // deep-link the exact chapter that answers a reader's question.
      const headTitle = SEARCH_TITLES[`${src.route}${slug}`] || (src.type === "book" && e.subtitle ? `${title} — ${e.subtitle}` : title);
      // BreadcrumbList (Home › Section › Title) on every library page.
      const section = SECTION_BY_ROUTE[src.route];
      const crumbs = [{ name: "Home", path: "" }];
      if (section) crumbs.push(section);
      crumbs.push({ name: title, path: `${src.route}${slug}` });
      const schemas = [breadcrumbSchema(crumbs)];
      if (faqEntries.length) {
        schemas.push({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqEntries.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: String(f.a).replace(/[*_]/g, "") },
          })),
        });
      }
      if (src.type === "book") {
        const chapters = Array.isArray(contentObj?.chapters) ? contentObj.chapters : [];
        schemas.push({
          "@context": "https://schema.org",
          "@type": "Book",
          name: title,
          ...(e.subtitle ? { alternativeHeadline: e.subtitle } : {}),
          ...(e.blurb ? { description: e.blurb } : {}),
          author: { "@type": "Person", name: AUTHOR_NAME },
          url,
          bookFormat: "https://schema.org/EBook",
          inLanguage: "en",
          isAccessibleForFree: true,
          ...(chapters.length ? { numberOfPages: chapters.length } : {}),
          ...(chapters.length ? {
            hasPart: chapters.map((c) => ({
              "@type": "Chapter",
              position: c.n,
              name: c.title,
              url: `${url}#ch-${c.n}`,
            })),
          } : {}),
        });
      }
      const head = buildHead({ title: headTitle, description, url, image, type: src.type || "article", schemas });
      let bodyHtml = "";
      const fromPage = await pageBody(`${src.route}${slug}`.replace(/\/$/, ""), title);
      if (fromPage?.html) bodyHtml = fromPage.html;
      if (bodyHtml) withBody++;
      else if (src.body) {
        try {
          bodyHtml = src.body(e) || "";
          if (bodyHtml) withBody++;
        } catch { /* leave head-only */ }
      } else if (contentObj) {
        try {
          bodyHtml = src.contentBody ? src.contentBody(e, contentObj) : bodyFromContent({ title: (src.heading && src.heading(e)) || title, subtitle: e.subtitle || description, bare: src.bare, sectionLabel: e.group || e.kicker, contentObj, routePath });
          if (bodyHtml) withBody++;
        } catch { /* leave head-only */ }
      }
      writeRoute(template, { path: `${src.route}${slug}` }, head, bodyHtml);
      wrote++;
    }
  }
  console.log(`[prerender] injected crawlable body content into ${withBody} library pages`);

  // A page per Honest Answer (/answers/:slug). The head is built from the
  // answer itself: the question is the title (as the page's SEOMeta has it),
  // the first paragraph, cut to a whole sentence, the description. The body
  // is the answer word for word, the essay while it is public, the book, and
  // the previous and next question.
  {
    const answers = await loadAnswers();
    const shelf = loadEssayShelf(REPO_ROOT);
    answers.forEach((a, i) => {
      const route = `/answers/${a.slug}`;
      const url = `${SITE_URL}${route}`;
      const box = answerBox(route);
      const head = buildHead({
        title: a.question,
        description: described(route, (a.paragraphs ?? [])[0] || a.question),
        url,
        image: ogImageUrl(a.question),
        type: "article",
        schemas: [
          breadcrumbSchema([{ name: "Home", path: "" }, SECTION_BY_ROUTE["/answers/"], { name: a.question, path: route }]),
          // The question and the answer's own opening, word for word (data/answers.ts).
          ...((a.paragraphs ?? []).length ? [{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [{ "@type": "Question", name: a.question, acceptedAnswer: { "@type": "Answer", text: box ? `In short. ${box.text}\n\n${a.paragraphs.join("\n\n")}` : a.paragraphs.join("\n\n"), url } }],
          }] : []),
        ],
      });
      const prev = answers[i - 1];
      const next = answers[i + 1];
      const body = article([
        `<p class="pre-eyebrow"><a href="/answers">Honest answers</a></p>`,
        `<h1>${escapeHtml(a.question)}</h1>`,
        (a.paragraphs ?? []).map((x) => `<p>${escapeHtml(x)}</p>`).join("\n"),
        inShortHtml(box),
        argued(a),
        a.essaySlug && shelf.isPublic(a.essaySlug) ? `<p><a href="/writing/${escapeHtml(a.essaySlug)}">The full essay: ${escapeHtml(a.essayTitle ?? "")}</a></p>` : "",
        a.bookHref && a.bookTitle ? `<p><a href="${escapeHtml(a.bookHref)}">The book behind it: ${escapeHtml(a.bookTitle)}</a></p>` : "",
        `<nav aria-label="Previous and next question"><ul>`,
        prev ? `<li><a href="/answers/${escapeHtml(prev.slug)}">Previous: ${escapeHtml(prev.question)}</a></li>` : "",
        next ? `<li><a href="/answers/${escapeHtml(next.slug)}">Next: ${escapeHtml(next.question)}</a></li>` : "",
        `<li><a href="/answers">All the questions</a></li>`,
        `</ul></nav>`,
      ]);
      writeRoute(template, { path: route }, head, body);
      wrote++;
    });
    console.log(`[prerender] wrote ${answers.length} Honest Answer pages`);
  }

  // A page per critical review (/books/reviews/:slug). The body is the
  // approved review text, word for word.
  {
    const data = readJsonSafe("client/src/data/book-reviews.json");
    const reviews = data?.reviews ?? [];
    const notice = data?.esvNotice ?? "";
    const amazonMod = await loadTs("shared/amazonAssociate.ts");
    const tagLink = amazonMod.withAmazonTag || ((href) => href);
    const disclosure = amazonMod.AMAZON_ASSOCIATE_DISCLOSURE || "As an Amazon Associate, LiveWell Publishing earns from qualifying purchases.";
    const tag = amazonMod.AMAZON_ASSOCIATE_TAG || "livewell0b41-20";
    reviews.forEach((r, i) => {
      const route = `/books/reviews/${r.slug}`;
      const url = `${SITE_URL}${route}`;
      const bodyText = (r.paragraphs ?? []).join("\n\n");
      const head = buildHead({
        title: r.seoTitle || r.title,
        description: described(route, r.seoDescription || (r.paragraphs ?? [])[0] || r.title),
        url,
        image: ogImageUrl(r.title),
        type: "article",
        schemas: [
          breadcrumbSchema([{ name: "Home", path: "" }, { name: "Books", path: "/books" }, SECTION_BY_ROUTE["/books/reviews/"], { name: r.title, path: route }]),
          {
            "@context": "https://schema.org",
            "@type": "Review",
            name: r.seoTitle || r.title,
            reviewBody: bodyText,
            url,
            author: { "@type": "Person", name: "James C. Bell" },
            itemReviewed: {
              "@type": "Book",
              name: r.title,
              author: { "@type": "Person", name: r.author },
              publisher: { "@type": "Organization", name: r.publisher },
              datePublished: String(r.year),
              isbn: r.isbn,
            },
          },
        ],
      });
      const prev = reviews[i - 1];
      const next = reviews[i + 1];
      const body = article([
        `<p class="pre-eyebrow"><a href="/books/reviews">Books James has reviewed</a></p>`,
        `<h1>${escapeHtml(r.title)}</h1>`,
        `<p class="pre-subtitle">${escapeHtml(`${r.author}. ${r.publisher}, ${r.year}.`)}</p>`,
        (r.paragraphs ?? []).map((x) => `<p>${escapeHtml(x)}</p>`).join("\n"),
        notice ? `<p>${escapeHtml(notice)}</p>` : "",
        r.amazonUrl ? `<p><a href="${escapeHtml(tagLink(r.amazonUrl))}">Find it on Amazon</a></p>` : "",
        `<p>${escapeHtml(disclosure)} Links use ?tag=${escapeHtml(tag)}.</p>`,
        `<nav aria-label="Previous and next review"><ul>`,
        prev ? `<li><a href="${escapeHtml(prev.href)}">Previous: ${escapeHtml(prev.title)}</a></li>` : "",
        next ? `<li><a href="${escapeHtml(next.href)}">Next: ${escapeHtml(next.title)}</a></li>` : "",
        `<li><a href="/books/reviews">All the reviews</a></li>`,
        `</ul></nav>`,
      ]);
      writeRoute(template, { path: route }, head, body);
      wrote++;
    });
    console.log(`[prerender] wrote ${reviews.length} book review pages`);
  }

  // The tracks (/tracks/:slug and /tracks/:slug/:n), from client/public/tracks.
  // A track's head is its own title and subtitle, and its body the sessions
  // in order. A session's body is the session as the page shows it: the
  // teaching, the page it opens, the question, the thing to do, the verse,
  // any care line, and the group guide.
  {
    const index = readJsonSafe("client/public/tracks/index.json");
    let n = 0;
    const linkLi = (l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>: ${escapeHtml(l.why)}</li>`;
    for (const brief of index?.tracks || []) {
      const t = readJsonSafe(`client/public/tracks/${brief.slug}.json`);
      if (!t) continue;
      const total = t.sessions.length;
      const route = `/tracks/${t.slug}`;
      const crumbs = [{ name: "Home", path: "" }, SECTION_BY_ROUTE["/tracks/"], { name: t.title, path: route }];
      // The page's one data file, asked for with the page (the same request its fetch makes).
      const data = `\n    <link rel="preload" as="fetch" crossorigin="anonymous" href="/tracks/${t.slug}.json">`;
      const title = `${t.title}: A Track in ${total} Sessions`;
      writeRoute(
        template,
        { path: route },
        buildHead({ title, description: t.subtitle, url: `${SITE_URL}${route}`, image: ogImageUrl(t.title), type: "article", schemas: [breadcrumbSchema(crumbs)] }) + data,
        article([
          `<p class="pre-eyebrow"><a href="/tracks">Tracks</a></p>`,
          `<h1>${escapeHtml(t.title)}</h1>`,
          `<p class="pre-subtitle">${escapeHtml(t.subtitle)}</p>`,
          t.intro.map((x) => `<p>${escapeHtml(x)}</p>`).join("\n"),
          sec(`The ${total} sessions`, `<ol>\n${t.sessions.map((x) => `<li><a href="${route}/${x.n}">${escapeHtml(x.title)}</a>: about ${x.minutes} minutes. Opens: ${escapeHtml(x.open.label)}.</li>`).join("\n")}\n</ol>`),
        ]),
      );
      n++;
      for (const x of t.sessions) {
        const sRoute = `${route}/${x.n}`;
        const sTitle = `${x.title}, Session ${x.n} of ${total}`;
        const prev = t.sessions[x.n - 2];
        const next = t.sessions[x.n];
        writeRoute(
          template,
          { path: sRoute },
          buildHead({
            title: sTitle,
            description: x.teaching[0].split(/(?<=[.?])\s/).slice(0, 2).join(" "),
            url: `${SITE_URL}${sRoute}`,
            image: ogImageUrl(x.title),
            type: "article",
            schemas: [breadcrumbSchema([...crumbs, { name: x.title, path: sRoute }])],
          }) + data,
          article([
            `<p class="pre-eyebrow"><a href="${route}">${escapeHtml(t.title)}</a>, session ${x.n} of ${total}</p>`,
            `<h1>${escapeHtml(x.title)}</h1>`,
            x.teaching.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n"),
            (x.care || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n"),
            sec("Then open this", `<ul>\n${[x.open, ...(x.also || [])].map(linkLi).join("\n")}\n</ul>`),
            sec("One question", `<p>${escapeHtml(x.question)}</p>`),
            sec("One thing to do", `<p>${escapeHtml(x.do)}</p>`),
            sec("One verse to keep", `<blockquote><p>${escapeHtml(x.verse.text)}</p><p>${escapeHtml(x.verse.ref)}, Berean Standard Bible</p></blockquote>`),
            sec("With a group", [`<p>${escapeHtml(x.group.open)}</p>`, `<ol>\n${x.group.discuss.map((q) => `<li>${escapeHtml(q)}</li>`).join("\n")}\n</ol>`, `<p>${escapeHtml(x.group.pray)}</p>`].join("\n")),
            `<nav aria-label="Previous and next session"><ul>`,
            prev ? `<li><a href="${route}/${prev.n}">Session ${prev.n}: ${escapeHtml(prev.title)}</a></li>` : "",
            next ? `<li><a href="${route}/${next.n}">Session ${next.n}: ${escapeHtml(next.title)}</a></li>` : "",
            `<li><a href="${route}">All ${total} sessions</a></li>`,
            `</ul></nav>`,
          ]),
        );
        n++;
      }
      // The leader's guide (/tracks/:slug/leader), when the track has one: how
      // to run the group, then every session's group guide in order, as the page
      // shows them. Its head matches the page's own SEOMeta (TrackLeader.tsx).
      const groupGuide = (x) =>
        [
          `<p>Before you meet, each person opens <a href="${escapeHtml(x.open.href)}">${escapeHtml(x.open.label)}</a>.</p>`,
          `<p>${escapeHtml(x.question)}</p>`,
          `<p>${escapeHtml(x.group.open)}</p>`,
          `<ol>\n${x.group.discuss.map((q) => `<li>${escapeHtml(q)}</li>`).join("\n")}\n</ol>`,
          `<p>${escapeHtml(x.verse.text)} (${escapeHtml(x.verse.ref)})</p>`,
          `<p>${escapeHtml(x.group.pray)}</p>`,
          (x.care || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n"),
        ].join("\n");
      if (t.leader) {
        const lRoute = `${route}/leader`;
        writeRoute(
          template,
          { path: lRoute },
          buildHead({
            title: `Leader's Guide: ${t.title}`,
            description: `How to run a small group through ${t.title}, ${total} sessions: the group, the room, the order of a meeting, hard questions, and each session's group guide.`,
            url: `${SITE_URL}${lRoute}`,
            image: ogImageUrl(`Leader's guide: ${t.title}`),
            type: "article",
            schemas: [breadcrumbSchema([...crumbs, { name: "Leader's guide", path: lRoute }])],
          }) + data,
          article([
            `<p class="pre-eyebrow"><a href="${route}">${escapeHtml(t.title)}</a></p>`,
            `<h1>${escapeHtml(`Leader's guide: ${t.title}`)}</h1>`,
            t.leader.about.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n"),
            ...t.leader.sections.map((p) =>
              sec(p.title, [p.body.map((b) => `<p>${escapeHtml(b)}</p>`).join("\n"), p.steps ? `<ol>\n${p.steps.map((x) => `<li>${escapeHtml(x)}</li>`).join("\n")}\n</ol>` : ""].join("\n")),
            ),
            sec(`The ${total} sessions, in order`, t.sessions.map((x) => `<h3><a href="${route}/${x.n}">Session ${x.n}: ${escapeHtml(x.title)}</a></h3>\n${groupGuide(x)}`).join("\n")),
            `<p><a href="${route}/print">The whole track on one page, to print</a></p>`,
          ]),
        );
        n++;
      }
      // The whole track on one page, to print (/tracks/:slug/print).
      const pRoute = `${route}/print`;
      writeRoute(
        template,
        { path: pRoute },
        buildHead({
          title: `${t.title}: The Whole Track, to Print`,
          description: `All ${total} sessions of ${t.title} on one page, to print or keep: the teaching, the page each session opens, one question, one thing to do, one verse, and the group guide.`,
          url: `${SITE_URL}${pRoute}`,
          image: ogImageUrl(t.title),
          type: "article",
          schemas: [breadcrumbSchema([...crumbs, { name: "The whole track, to print", path: pRoute }])],
        }) + data,
        article([
          `<p class="pre-eyebrow"><a href="${route}">${escapeHtml(t.title)}</a>, the whole track</p>`,
          `<h1>${escapeHtml(t.title)}</h1>`,
          `<p class="pre-subtitle">${escapeHtml(t.subtitle)}</p>`,
          t.intro.map((x) => `<p>${escapeHtml(x)}</p>`).join("\n"),
          ...t.sessions.map((x) =>
            sec(
              `Session ${x.n}: ${x.title}`,
              [
                x.teaching.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n"),
                (x.care || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n"),
                `<ul>\n${[x.open, ...(x.also || [])].map(linkLi).join("\n")}\n</ul>`,
                `<p>${escapeHtml(x.question)}</p>`,
                `<p>${escapeHtml(x.do)}</p>`,
                `<blockquote><p>${escapeHtml(x.verse.text)}</p><p>${escapeHtml(x.verse.ref)}, Berean Standard Bible</p></blockquote>`,
                `<p>${escapeHtml(x.group.open)}</p>`,
                `<ol>\n${x.group.discuss.map((q) => `<li>${escapeHtml(q)}</li>`).join("\n")}\n</ol>`,
                `<p>${escapeHtml(x.group.pray)}</p>`,
              ].join("\n"),
            ),
          ),
        ]),
      );
      n++;
    }
    wrote += n;
    console.log(`[prerender] wrote ${n} track, session, leader's guide and print pages`);
  }

  // The Academy's programs (/academy/:program), from client/public/academy/programs.json:
  // who each is for, what the reader will be able to do, and its tracks in order.
  {
    const programs = readJsonSafe("client/public/academy/programs.json")?.programs || [];
    const index = readJsonSafe("client/public/tracks/index.json")?.tracks || [];
    for (const p of programs) {
      const route = `/academy/${p.slug}`;
      const tracks = p.tracks.map((s) => index.find((t) => t.slug === s)).filter(Boolean);
      const sessions = tracks.reduce((n, t) => n + t.sessions.length, 0);
      const crumbs = [{ name: "Home", path: "" }, SECTION_BY_ROUTE["/academy/"], { name: p.title, path: route }];
      writeRoute(
        template,
        { path: route },
        buildHead({ title: `${p.title}: an Academy Program | LiveWell`, description: `${p.reader} ${p.outcome}`, url: `${SITE_URL}${route}`, image: ogImageUrl(p.title), schemas: [breadcrumbSchema(crumbs)] }),
        article([
          `<p class="pre-eyebrow"><a href="/academy">The LiveWell Academy</a></p>`,
          `<h1>${escapeHtml(p.title)}</h1>`,
          `<p class="pre-subtitle">${escapeHtml(p.reader)}</p>`,
          `<p>${escapeHtml(p.outcome)}</p>`,
          `<p>${tracks.length} tracks, ${sessions} sessions of about ten minutes.</p>`,
          sec("The path", `<ol>\n${tracks.map((t) => `<li><a href="/tracks/${t.slug}">${escapeHtml(t.title)}</a>: ${escapeHtml(t.subtitle)}</li>`).join("\n")}\n</ol>`),
          `<p>LiveWell Academy certificates are unaccredited. They record your own study on this site; they are not academic credit, a degree, a diploma or a credential for ordination or ministry.</p>`,
        ]),
      );
      wrote++;
    }
    console.log(`[prerender] wrote ${programs.length} Academy program pages`);
  }

  // A page per finished stop of the Bible Explorer (/study/explorer/:slug).
  // The head is the stop's own (its title, its line for older readers); the
  // body is the story at both reading levels, the verses, and the chapters.
  {
    const d = readJsonSafe("client/public/explorer/index.json");
    let n = 0;
    for (const st of (d?.stops || []).filter((x) => x.status === "finished")) {
      const s = readJsonSafe(`client/public/explorer/stops/${st.slug}.json`);
      if (!s) continue;
      const route = `/study/explorer/${s.slug}`;
      const title = `${s.title}: Bible Explorer`;
      const head = buildHead({
        title,
        description: s.summary.older,
        url: `${SITE_URL}${route}`,
        image: ogImageUrl(title),
        type: "article",
        schemas: [breadcrumbSchema([{ name: "Home", path: "" }, { name: "Bible Explorer", path: "/study/explorer" }, { name: s.title, path: route }])],
      });
      const paras = (list) => (list || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n");
      const body = article([
        `<p class="pre-eyebrow"><a href="/study/explorer">Bible Explorer</a></p>`,
        `<h1>${escapeHtml(s.title)}</h1>`,
        `<p class="pre-subtitle">${escapeHtml(s.summary.younger)}</p>`,
        sec("The story, for ages 7 to 11", paras(s.story?.younger)),
        sec("The story, for ages 12 to 16", paras(s.story?.older)),
        sec("What this shows us about God", `<p>${escapeHtml(s.god?.younger ?? "")}</p><p>${escapeHtml(s.god?.older ?? "")}</p>`),
        (s.verses || []).map((v) => `<blockquote>${escapeHtml(v.text)} <strong>${escapeHtml(v.ref)}</strong></blockquote>`).join("\n"),
        sec("Read it yourself", `<ul>${(s.read || []).map((r) => `<li><a href="${escapeHtml(r.href)}">${escapeHtml(r.label)}</a></li>`).join("")}</ul>`),
        `<p><a href="/study/explorer">The whole map</a></p>`,
      ]);
      writeRoute(template, { path: route }, head, body);
      wrote++;
      n++;
    }
    console.log(`[prerender] wrote ${n} Bible Explorer stops`);
  }

  // A page per finished moving picture of the Bible Explorer
  // (/study/explorer/watch/:slug). The head matches the page's own SEOMeta
  // (FILM_META in ExplorerFilm.tsx, held to the film's file by a test); the
  // body is every frame's caption at both reading levels, with its verse, so
  // the film reads in full before the script arrives.
  {
    const d = readJsonSafe("client/public/explorer/index.json");
    let n = 0;
    for (const fs0 of (d?.films || []).filter((x) => x.status === "finished")) {
      const f = readJsonSafe(`client/public/explorer/films/${fs0.slug}.json`);
      if (!f) continue;
      const route = `/study/explorer/watch/${f.slug}`;
      const title = `${f.title}: Bible Explorer`;
      // A shared link shows the film's own opening card (its poster,
      // written by scripts/export-film-video.mjs, 1200 by 630).
      const poster = `client/public/explorer/video/${f.slug}-poster.jpg`;
      const head = buildHead({
        title,
        description: f.line.older,
        url: `${SITE_URL}${route}`,
        image: fs.existsSync(poster) ? `${SITE_URL}/explorer/video/${f.slug}-poster.jpg` : ogImageUrl(title),
        type: "article",
        schemas: [breadcrumbSchema([{ name: "Home", path: "" }, { name: "Bible Explorer", path: "/study/explorer" }, { name: f.title, path: route }])],
      });
      const frame = (fr, i) =>
        `<li><h3>${i + 1}. ${escapeHtml(fr.name)}</h3><p>${escapeHtml(fr.younger)}</p><p>${escapeHtml(fr.older)}</p>${fr.verse ? `<blockquote>${escapeHtml(fr.verse.text)} <strong>${escapeHtml(fr.verse.ref)}</strong></blockquote>` : ""}</li>`;
      const body = article([
        `<p class="pre-eyebrow"><a href="/study/explorer">Bible Explorer</a></p>`,
        `<h1>${escapeHtml(f.title)}</h1>`,
        `<p class="pre-subtitle">${escapeHtml(f.line.younger)}</p>`,
        sec(`A moving picture in ${f.frames.length} parts`, `<ol>\n${f.frames.map(frame).join("\n")}\n</ol>`),
        sec("Think about it", `<p>${escapeHtml(f.think.younger)}</p><p>${escapeHtml(f.think.older)}</p>`),
        f.differ ? sec("Where churches differ", `<p>${escapeHtml(f.differ.text)} ${f.differ.links.map((l, i, all) => `${i === 0 ? "" : i === all.length - 1 ? " and " : ", "}<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`).join("")}.</p>`) : "",
        sec("Where the Bible says it", `<ul>${(f.read || []).map((r) => `<li><a href="${escapeHtml(r.href)}">${escapeHtml(r.label)}</a></li>`).join("")}</ul>`),
        `<p><a href="/study/explorer#watch">Everything in Watch and learn</a></p>`,
      ]);
      writeRoute(template, { path: route }, head, body);
      wrote++;
      n++;
    }
    console.log(`[prerender] wrote ${n} Bible Explorer moving pictures`);
  }

  // A page per film remade from James's essays, sermons and book
  // (/study/films/watch/:slug, pages/explorer/RemakeWatch.tsx). The head is
  // the page's own SEOMeta, built from the same data
  // (client/src/data/remakes.json, written by scripts/build-shorts.mjs); the
  // body is every word the film speaks, by section.
  {
    const d = readJsonSafe("client/src/data/remakes.json");
    const words = readJsonSafe("client/src/data/remake-words.json") || {};
    const said = (n) => [Math.floor(n / 60), n % 60].map((v, i) => (v ? `${v} ${i ? "second" : "minute"}${v === 1 ? "" : "s"}` : "")).filter(Boolean).join(" ");
    const from = (f) => (f.source.kind === "book" ? `From the book ${f.page?.title ?? f.source.name}` : f.source.kind === "post" ? `From a Facebook post of ${f.source.name}` : `From the ${f.source.kind} “${f.source.name}”`);
    let n = 0;
    for (const f of d?.remakes || []) {
      const route = `/study/films/watch/${f.slug}`;
      const head = buildHead({
        title: `${f.title}: A Film`,
        description: `${from(f)}, in James Bell's own words: a film of ${said(f.seconds)}, with every word written under it.`,
        url: `${SITE_URL}${route}`,
        image: `${d.host}/${f.slug}-poster.jpg`,
        type: "article",
        schemas: [
          breadcrumbSchema([{ name: "Home", path: "" }, { name: "Bible films", path: "/study/films" }, { name: f.title, path: route }]),
          videoSchema({
            name: f.title,
            description: `${from(f)}, in James Bell's own words: a film of ${said(f.seconds)}, with every word written under it.`,
            thumbnail: `${d.host}/${f.slug}-poster.jpg`,
            seconds: f.seconds,
            contentUrl: `${d.host}/${f.slug}.mp4`,
            url: `${SITE_URL}${route}`,
            uploadDate: readJsonSafe("client/src/data/film-dates.json")?.remakes?.[f.slug],
          }),
        ],
      });
      const line = (l) => (l.ref ? `<blockquote>${escapeHtml(l.text)} <strong>${escapeHtml(l.ref)}</strong></blockquote>` : `<p>${escapeHtml(l.text)}</p>`);
      const body = article([
        `<p class="pre-eyebrow"><a href="/study/films?series=remakes">From James's essays and sermons</a></p>`,
        `<h1>${escapeHtml(f.title)}</h1>`,
        `<p class="pre-subtitle">${escapeHtml(`${from(f)}. ${said(f.seconds)}.`)}</p>`,
        f.page ? `<p><a href="${escapeHtml(f.page.href)}">${escapeHtml(f.page.title)}</a></p>` : "",
        ...(words[f.slug] || []).map((sct) => sec(sct.title, sct.lines.map(line).join("\n"))),
        `<p><a href="/study/films">Every film</a></p>`,
      ]);
      writeRoute(template, { path: route }, head, body);
      wrote++;
      n++;
    }
    console.log(`[prerender] wrote ${n} films remade from James's essays and sermons`);
  }

  wrote += prerenderQuestions(template);

  CHAPTER_HEAD = await loadTs("client/src/lib/chapterHead.ts");
  const studyBible = prerenderStudyBible(template);
  wrote += studyBible;
  console.log(`[prerender] wrote ${studyBible} Study Bible pages (books, chapters, acts, doctrines)`);

  // Route-table extraction: every static route whose component declares
  // <SEOMeta title="..." description="..." /> as string literals gets a real
  // head built from its own copy — the prerendered head is exactly what the
  // SPA renders client-side. Param routes, admin, thank-you flows, and
  // noindex pages are skipped; curated STATIC_PAGES above win on conflict.
  const written = new Set([...STATIC_PAGES, SUPPORT_HEAD].map((p) => p.path));
  const appSrc = fs.readFileSync(path.join(REPO_ROOT, "client/src/App.tsx"), "utf8");
  const importMap = {};
  // Two lazy forms are in use: the one-liner `lazy(() => import("./pages/X"))`
  // and the named-export form, which wraps and usually breaks across lines:
  //   const X = lazy(() =>
  //     import("./pages/X").then((m) => ({ default: m.X }))
  //   );
  // Matching only the first form silently dropped the second from prerendering
  // — a page could ship a perfect literal <SEOMeta> and still serve the
  // homepage head. Match up to the closing quote of the import path and let
  // whatever follows be whatever it is.
  for (const m of appSrc.matchAll(/const (\w+) = lazy\(\(\) =>\s*import\("(\.\/pages\/[^"]+)"/g)) {
    importMap[m[1]] = m[2];
  }
  for (const m of appSrc.matchAll(/^import (\w+) from "(\.\/pages\/[^"]+)";/gm)) {
    importMap[m[1]] = m[2];
  }
  const routePairs = [];
  for (const m of appSrc.matchAll(/<Route path="([^"]+)" component=\{(\w+)\}/g)) {
    routePairs.push([m[1], m[2]]);
  }
  for (const m of appSrc.matchAll(/<Route path="([^"]+)">\s*<(\w+)[\s/>]/g)) {
    routePairs.push([m[1], m[2]]);
  }
  const uncovered = [];
  let extracted = 0;
  for (const [routePath, comp] of routePairs) {
    if (routePath.includes(":") || routePath.includes("*")) continue;
    if (routePath.startsWith("/admin")) continue;
    if (routePath.includes("thank-you") || routePath.includes("/success")) continue;
    const normalized = routePath === "/" ? "" : routePath;
    if (routePath === "/404" || written.has(normalized)) continue;
    const rel = importMap[comp];
    if (!rel) {
      // A redirect route (ToToolsRedirect, ToStudyRedirect, …) has no
      // page of its own and needs no head; it is not an uncovered page.
      if (/Redirect$/.test(comp)) continue;
      // Report rather than skip in silence. A component the import scanner
      // cannot resolve is exactly how /book-bundles and /article-collections
      // went un-prerendered without anything saying so.
      uncovered.push(`${routePath} (component ${comp} — import not resolved)`);
      continue;
    }
    const compPath = path.join(REPO_ROOT, "client/src", rel.replace(/^\.\//, "")) + ".tsx";
    let compSrc;
    try {
      compSrc = fs.readFileSync(compPath, "utf8");
    } catch {
      uncovered.push(`${routePath} (no file)`);
      continue;
    }
    const tagMatch = compSrc.match(/<SEOMeta([\s\S]*?)\/?>(?=[\s<])/);
    if (!tagMatch) {
      uncovered.push(`${routePath} (no SEOMeta)`);
      continue;
    }
    const tag = tagMatch[1];
    // A page that says noindex (the off-shelf book pages, /roadmap) gets its
    // own head with noindex in it, so the static file says what the page says
    // instead of serving the shell's "index, follow".
    // A conditional noindex={...} cannot be resolved here; skip it as before.
    if (/\bnoindex=\{/.test(tag)) continue;
    const pageNoindex = /\bnoindex\b/.test(tag);
    // A literal attribute, or a template literal whose ${refs} all resolve to
    // same-file `const NAME = "..."` strings (the ebook-funnel pattern).
    const resolveAttr = (name) => {
      const lit = tag.match(new RegExp(`\\b${name}="([^"{}]+)"`));
      if (lit) return lit[1];
      const wrapped = tag.match(new RegExp(`\\b${name}=\\{"([^"]+)"\\}`));
      if (wrapped) return wrapped[1];
      const tpl = tag.match(new RegExp(`\\b${name}=\\{\`([^\`]+)\`\\}`));
      if (!tpl) return null;
      let out = tpl[1];
      for (const ref of out.matchAll(/\$\{(\w+)\}/g)) {
        const constM = compSrc.match(new RegExp(`const ${ref[1]} = "([^"]+)"`));
        if (!constM) return null;
        out = out.replace(ref[0], constM[1]);
      }
      return out.includes("${") ? null : out;
    };
    const title = resolveAttr("title");
    const description = resolveAttr("description");
    if (!title || !description) {
      uncovered.push(`${routePath} (dynamic meta)`);
      continue;
    }
    const url = `${SITE_URL}${routePath}`;
    const own = await pageBody(routePath, title);
    const pressOg = {
      "/books/blind-spots": "/covers/press/blind-spots-og.jpg",
      "/books/why-believe": "/covers/press/why-believe-og.jpg",
      "/books/a-higher-allegiance": "/covers/press/a-higher-allegiance-og.jpg",
      "/books/the-end-of-christian-america": "/covers/press/the-end-of-christian-america-og.jpg",
    }[routePath];
    const head = buildHead({
      title,
      description,
      url,
      image: pressOg ? `${SITE_URL}${pressOg}` : ogImageUrl(title),
      type: pressOg ? "book" : "website",
      noindex: pageNoindex,
      schemas: own?.schemas ?? [],
    });
    writeRoute(template, { path: routePath }, own?.headExtra ? `${head}\n    ${own.headExtra}` : head, (routePath === "/studyguides" && own?.html ? own.html + hubListingHtml(routePath, { heading: false }) : own?.html) || hubListingHtml(routePath));
    written.add(routePath);
    extracted++;
    wrote++;
  }
  console.log(`[prerender] extracted ${extracted} route heads from component SEOMeta literals`);
  if (uncovered.length) {
    console.log(`[prerender] ${uncovered.length} static routes still serve the homepage head (no literal SEOMeta):`);
    for (const u of uncovered) console.log(`  - ${u}`);
  }

  // Track which /writing/:slug essays already got prerendered from the DB, so
  // the static-library pass below doesn't double-write them.
  const writtenEssaySlugs = new Set();

  // Slugs whose database row exists but is unpublished: the admin takedown.
  // The API 404s them and never falls back to a static copy, so neither the
  // static-library pass nor the shelf pass below may write them a head.
  const unpublishedSlugs = new Set();

  // DB-driven pages
  const conn = await loadDb();
  if (conn) {
    try {
      try {
        const [hidden] = await conn.query("SELECT slug FROM posts WHERE published = false");
        for (const r of hidden) if (r?.slug) unpublishedSlugs.add(r.slug);
      } catch { /* legacy schema: nothing to hold back */ }
      const [posts] = await conn.query(
        `SELECT ${await selectList(conn, "posts", ["slug", "title", "excerpt", "summary", "pillar", "body", "coverImage", "publishedAt", "updatedAt", "createdAt"])} FROM posts WHERE published = true`
      );
      for (const row of posts) {
        const visibility = SHELF.visibility(row.slug, essayDate(row));
        if (visibility === "retired" || visibility === "pending") {
          const pending = visibility === "pending";
          writeRetiredEssay(template, { slug: row.slug, title: pending ? SHELF.entries.get(row.slug).title : row.title, pending });
          wrote++;
          writtenEssaySlugs.add(row.slug);
          continue;
        }
        const post = withRewrite(row);
        const url = `${SITE_URL}/writing/${post.slug}`;
        const route = `/writing/${post.slug}`;
        // Use the essay's own cover when present; otherwise render a per-essay
        // branded card from its title (+ pillar) via the dynamic OG endpoint.
        const image =
          post.coverImage || ogImageUrl(post.title, post.pillar || undefined);
        const description = described(route, essaySummary(post) || post.excerpt || post.title);
        const publishedIso = post.publishedAt
          ? new Date(post.publishedAt).toISOString()
          : new Date(post.createdAt).toISOString();
        const modifiedIso = post.updatedAt
          ? new Date(post.updatedAt).toISOString()
          : publishedIso;
        const head = buildHead({
          title: essaySearchTitle(post.slug, post.title),
          description,
          url,
          image,
          type: "article",
          publishedDate: publishedIso,
          modifiedDate: modifiedIso,
          schemas: [
            articleSchema(post, url, image),
            breadcrumbSchema([
              { name: "Home", path: "" },
              { name: "Essays", path: "/writing" },
              { name: post.title, path: `/writing/${post.slug}` },
            ]),
          ],
        });
        const bodyHtml = bodyFromContent({
          title: post.title,
          subtitle: post.excerpt || "",
          sectionLabel: post.pillar || "",
          markdown: post.body || "",
          published: publishedIso,
          modified: modifiedIso,
          related: relatedHtml(post.slug, liveShelf()),
          summary: essaySummary(post),
          routePath: route,
        });
        writeRoute(template, { path: `/writing/${post.slug}` }, head, bodyHtml);
        wrote++;
        writtenEssaySlugs.add(post.slug);
      }

      const [books] = await conn.query(
        `SELECT ${await selectList(conn, "books", ["slug", "title", "description", "author", "coverImage"])} FROM books WHERE published = true AND slug IS NOT NULL`
      );
      for (const book of books) {
        // A book with a page of its own keeps the head and the words that page wrote.
        if (SSR_BODIES[`/books/${book.slug}`]) continue;
        const url = `${SITE_URL}/books/${book.slug}`;
        const image = book.coverImage || OG_DEFAULT;
        const description = book.description || book.title;
        const head = buildHead({
          title: `${book.title} — ${book.author || AUTHOR_NAME}`,
          description,
          url,
          image,
          type: "book",
          // Only the three books on the /books shelf are offered to crawlers.
          noindex: !SHELF_BOOK_SLUGS.has(book.slug),
          schemas: [
            bookSchema(book, url, image),
            breadcrumbSchema([
              { name: "Home", path: "" },
              { name: "Books", path: "/books" },
              { name: book.title, path: `/books/${book.slug}` },
            ]),
          ],
        });
        writeRoute(template, { path: `/books/${book.slug}` }, head);
        wrote++;
      }
    } catch (e) {
      // A database problem costs the database pages only; the static essay
      // library below must still be written (it used to be skipped entirely,
      // leaving every essay with the homepage's title and description).
      console.error(`[prerender] database pages skipped: ${e.message}`);
    } finally {
      await conn.end();
    }
  }

  // The reading paths. Their pages read a file and a code list, never the
  // database, so they are written here with or without one. Until 2026-12-28
  // nothing wrote them, and each answered a search engine with the front page.
  const guidePaths = readJsonSafe("client/public/reading-paths/index.json")?.paths ?? [];
  for (const p of guidePaths) {
    const route = `/reading-paths/${p.slug}`;
    const stop = (u) => `/studyguides/${String(u).split("/studyguides/")[1] ?? ""}`;
    writeRoute(template, { path: route }, buildHead({
      title: `${p.title}: Study Guides in Order`,
      description: p.subtitle,
      url: `${SITE_URL}${route}`,
      type: "website",
      schemas: [breadcrumbSchema([{ name: "Home", path: "" }, { name: "Study guides", path: "/studyguides" }, { name: p.title, path: route }])],
    }), article([
      `<p class="pre-eyebrow"><a href="/tools">Tools</a></p>`,
      `<h1>${escapeHtml(p.title)}</h1>`,
      `<p class="pre-lede">${escapeHtml(p.subtitle)}</p>`,
      mdToHtml(p.intro.trim()),
      sec("The studies, in order", `<ol>\n${p.stops.map((x) => `<li><a href="${escapeHtml(stop(x.url))}">${escapeHtml(x.guide)}</a>. ${escapeHtml(x.why)}</li>`).join("\n")}\n</ol>`),
      `<p>${escapeHtml(p.closing)}</p>`,
    ]));
    wrote++;
  }
  // The older essay paths stay open but unlisted: most of their essays are off the shelf.
  const pathsMod = await loadTs("client/src/lib/readingPaths.ts");
  for (const p of (pathsMod.readingPaths ?? pathsMod.READING_PATHS ?? []).filter((x) => !x.externalHref)) {
    writeRoute(template, { path: `/reading-paths/${p.slug}` }, buildHead({ title: `${p.title}: A Reading Path`, description: p.description, url: `${SITE_URL}/reading-paths/${p.slug}`, type: "website", noindex: true }));
    wrote++;
  }

  // Static-library essays. These are served by api/index.ts behind the live DB
  // (no DB row of their own), so without this pass they appear in the sitemap
  // but get the generic SPA shell head and an empty crawlable body. Prerender
  // every static essay not already written from the DB. Runs with or without a
  // DB connection, since the generated file is a committed build artifact.
  try {
    const staticLib = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, "content/static-library.generated.json"), "utf8")
    );
    let staticWrote = 0;
    let staticRetired = 0;
    for (const raw of staticLib) {
      if (!raw || !raw.slug || raw.published === false) continue;
      if (writtenEssaySlugs.has(raw.slug) || TAKEN_DOWN.has(raw.slug) || unpublishedSlugs.has(raw.slug)) continue;
      const visibility = SHELF.visibility(raw.slug, essayDate(raw));
      if (visibility === "retired" || visibility === "pending") {
        const pending = visibility === "pending";
        writeRetiredEssay(template, { slug: raw.slug, title: pending ? SHELF.entries.get(raw.slug).title : raw.title, pending });
        wrote++;
        staticRetired++;
        writtenEssaySlugs.add(raw.slug);
        continue;
      }
      const rec = withRewrite(raw);
      const url = `${SITE_URL}/writing/${rec.slug}`;
      const route = `/writing/${rec.slug}`;
      const image = rec.coverImage || ogImageUrl(rec.title, rec.pillar || undefined);
      const description = described(route, essaySummary(rec) || rec.excerpt || rec.title);
      const publishedIso = rec.publishedAt
        ? new Date(rec.publishedAt).toISOString()
        : new Date(rec.createdAt || Date.parse("2026-01-01")).toISOString();
      const modifiedIso = rec.updatedAt ? new Date(rec.updatedAt).toISOString() : publishedIso;
      const head = buildHead({
        title: essaySearchTitle(rec.slug, rec.title),
        description,
        url,
        image,
        type: "article",
        publishedDate: publishedIso,
        modifiedDate: modifiedIso,
        schemas: [
          articleSchema(rec, url, image),
          breadcrumbSchema([
            { name: "Home", path: "" },
            { name: "Essays", path: "/writing" },
            { name: rec.title, path: `/writing/${rec.slug}` },
          ]),
        ],
      });
      const bodyHtml = bodyFromContent({
        title: rec.title,
        subtitle: rec.excerpt || "",
        sectionLabel: rec.pillar || "",
        markdown: rec.body || "",
        published: publishedIso,
        modified: modifiedIso,
        related: relatedHtml(rec.slug, liveShelf()),
        summary: essaySummary(rec),
        routePath: route,
      });
      writeRoute(template, { path: `/writing/${rec.slug}` }, head, bodyHtml);
      wrote++;
      staticWrote++;
      writtenEssaySlugs.add(rec.slug);
    }
    console.log(`[prerender] static library: ${staticWrote} essays prerendered, ${staticRetired} retired notices (of ${staticLib.length})`);
  } catch (e) {
    console.warn(`[prerender] static library skipped: ${e.message}`);
  }

  // The shelf itself: a public shelf essay neither pass above wrote (a build
  // with no database, or a rewrite with no row anywhere) still gets its own
  // head, from its rewrite or the committed shelf, so it never unfurls as the
  // home page.
  let shelfWrote = 0;
  for (const e of SHELF.liveEssays()) {
    if (writtenEssaySlugs.has(e.slug) || unpublishedSlugs.has(e.slug)) continue;
    const rewrite = SHELF.overrideRecords.get(e.slug);
    const url = `${SITE_URL}/writing/${e.slug}`;
    const route = `/writing/${e.slug}`;
    const title = rewrite?.title || e.title;
    const description = described(route, essaySummary(rewrite) || (rewrite ? rewrite.excerpt : e.blurb) || title);
    const image = ogImageUrl(title);
    const rec = rewrite
      ? { slug: e.slug, title, excerpt: rewrite.excerpt, body: rewrite.body, publishedAt: rewrite.updated, createdAt: rewrite.updated, updatedAt: rewrite.updated }
      : null;
    const head = buildHead({
      title: essaySearchTitle(e.slug, title),
      description,
      url,
      image,
      type: "article",
      publishedDate: rec ? new Date(rec.publishedAt).toISOString() : undefined,
      modifiedDate: rec ? new Date(rec.updatedAt).toISOString() : undefined,
      schemas: rec
        ? [
            articleSchema(rec, url, image),
            breadcrumbSchema([
              { name: "Home", path: "" },
              { name: "Essays", path: "/writing" },
              { name: title, path: `/writing/${e.slug}` },
            ]),
          ]
        : [
            breadcrumbSchema([
              { name: "Home", path: "" },
              { name: "Essays", path: "/writing" },
              { name: title, path: `/writing/${e.slug}` },
            ]),
          ],
    });
    const bodyHtml = rec
      ? bodyFromContent({
          title,
          subtitle: rec.excerpt,
          sectionLabel: "",
          markdown: rec.body,
          published: rec.publishedAt,
          modified: rec.updatedAt,
          related: relatedHtml(e.slug, liveShelf()),
          summary: essaySummary(rewrite),
          routePath: route,
        })
      : "";
    writeRoute(template, { path: `/writing/${e.slug}` }, head, bodyHtml);
    wrote++;
    shelfWrote++;
    writtenEssaySlugs.add(e.slug);
  }
  if (shelfWrote) console.log(`[prerender] shelf: ${shelfWrote} essays written from the shelf (no database or static row)`);

  write404(template);
  console.log(`[prerender] wrote ${wrote} per-route HTML files into ${DIST_DIR}`);
  // llms.txt names the Support page only once giving is open; the committed file never does.
  if (writeBuiltLlms(DIST_DIR)) console.log("[prerender] added the Support page to llms.txt (giving is open)");
}

/**
 * The apologetics library (client/public/questions/, scripts/lib/questions.mjs):
 * the room, the claims index, each area with a page, and each piece, its
 * whole text in the static shell for first paint. A pending page's head says
 * noindex (the SPA's SEOMeta says the same) and its text carries the review
 * line; none of them is in the sitemap. A live page lists only live pages.
 */
const QUESTIONS_REVIEW = "This page is being reviewed and is not yet published.";
function prerenderQuestions(template) {
  const q = loadQuestions(REPO_ROOT);
  if (!q.areas.length) return 0;
  let n = 0;
  const review = (pending) => (pending ? `<p class="pre-subtitle">${escapeHtml(QUESTIONS_REVIEW)}</p>` : "");
  const room = { name: "The case for the faith", path: "/questions" };
  const write = (route, { title, description, pending, type = "website", crumbs, body }) => {
    const head = buildHead({
      title: SEARCH_TITLES[route] || title,
      description,
      url: `${SITE_URL}${route}`,
      image: ogImageUrl(title),
      type,
      noindex: pending,
      schemas: pending ? [] : [breadcrumbSchema([{ name: "Home", path: "" }, ...crumbs])],
    });
    writeRoute(template, { path: route }, head, body);
    n++;
  };
  const shown = (a, pending) => a.pieces.filter((p) => p.live || pending);
  const list = (items) => `<ul>\n${items.map((x) => `<li>${inline(x)}</li>`).join("\n")}\n</ul>`;
  /** page -> its one-minute films, in order (client/src/data/shorts.json, written by scripts/build-shorts.mjs). */
  const SHORTS_BY_PAGE = new Map();
  for (const x of readJsonSafe("client/src/data/shorts.json")?.shorts ?? []) SHORTS_BY_PAGE.set(x.page, [...(SHORTS_BY_PAGE.get(x.page) ?? []), x]);

  // The room and the claims index (pending while no area is live).
  const roomPending = !q.roomLive;
  write("/questions", {
    title: "The case for the faith",
    description: "Hard questions about Christianity, taken one at a time: the objection at its strongest, what is true in it, the evidence, the argument, and books on both sides.",
    pending: roomPending,
    crumbs: [room],
    body: article([
      `<p class="pre-eyebrow"><a href="/topics">Questions</a></p>`,
      `<h1>The case for the faith</h1>`,
      review(roomPending),
      sec("Ten areas", `<ol>\n${q.areas.map((a) => {
        const k = shown(a, roomPending).length;
        return k && a.page ? `<li><a href="/questions/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a> (${k} ${k === 1 ? "piece" : "pieces"})${a.line ? `. ${escapeHtml(a.line)}` : ""}</li>` : `<li>${escapeHtml(a.title)} (being written)</li>`;
      }).join("\n")}\n</ol>`),
    ]),
  });
  const claims = q.areas.flatMap((a) => a.pieces.filter((p) => p.live || roomPending).flatMap((p) => (p.claims || []).map((c) => ({ ...c, a, p }))));
  write("/questions/claims", {
    title: "Look up a claim",
    description: "Claims made against the Christian faith, each with the work it comes from and a link to the page that answers it.",
    pending: roomPending,
    crumbs: [room, { name: "Look up a claim", path: "/questions/claims" }],
    body: article([
      `<p class="pre-eyebrow"><a href="/questions">The case for the faith</a></p>`,
      `<h1>Look up a claim</h1>`,
      review(roomPending),
      `<ul>\n${claims.map((c) => `<li>${escapeHtml(c.claim)}. ${escapeHtml(c.proponent)}, <cite>${escapeHtml(c.work)}</cite> (${c.year}). <a href="/questions/${escapeHtml(c.a.slug)}/${escapeHtml(c.p.slug)}">${escapeHtml(c.p.question)}</a></li>`).join("\n")}\n</ul>`,
    ]),
  });

  for (const a of q.areas.filter((x) => x.page)) {
    const areaRoute = `/questions/${a.slug}`;
    const pg = a.page;
    write(areaRoute, {
      title: a.title,
      description: a.line || pg.intro.split("\n\n")[0],
      pending: !a.live,
      crumbs: [room, { name: a.title, path: areaRoute }],
      body: article([
        `<p class="pre-eyebrow"><a href="/questions">The case for the faith</a></p>`,
        `<h1>${escapeHtml(a.title)}</h1>`,
        review(!a.live),
        mdToHtml(pg.intro),
        sec("The questions", `<ol>\n${shown(a, !a.live).map((p) => `<li><a href="/questions/${escapeHtml(a.slug)}/${escapeHtml(p.slug)}">${escapeHtml(p.question)}</a></li>`).join("\n")}\n</ol>`),
        sec("Words these pages use", `<dl>\n${(pg.words || []).map((w) => `<dt>${escapeHtml(w.term)}</dt><dd>${escapeHtml(w.meaning)}</dd>`).join("\n")}\n</dl>`),
        sec("Where else to look", list(pg.elsewhere || [])),
      ]),
    });
    for (const p of a.pieces) {
      const route = `/questions/${a.slug}/${p.slug}`;
      // The page's one-minute films, by the names their cards show (components/ShortAnswers.tsx).
      // Their spoken words are not written here: the page shows them only once a film is opened.
      const shortsHere = SHORTS_BY_PAGE.get(route) || [];
      const parts = p.sections.map((s) =>
        sec(s.heading, s.role === "argument"
          ? [mdToHtml(s.intro), `<ol>\n${s.steps.map((t) => `<li>${inline(t)}</li>`).join("\n")}\n</ol>`, `<p><strong>${inline(s.conclusion)}</strong></p>`, mdToHtml(s.after)].join("\n")
          : mdToHtml(s.body))
      );
      const qBox = answerBox(route);
      write(route, {
        title: p.question,
        description: described(route, p.shortAnswer),
        pending: !p.live,
        type: "article",
        crumbs: [room, { name: a.title, path: areaRoute }, { name: p.question, path: route }],
        body: article([
          `<p class="pre-eyebrow"><a href="${areaRoute}">${escapeHtml(a.title)}</a></p>`,
          `<h1>${escapeHtml(p.question)}</h1>`,
          review(!p.live),
          inShortHtml(qBox),
          // A small heading over the short answer, as the page's own card has it
          // (.qx-short), so the answer sits where the page puts it and the
          // page's paragraph is never the larger paint.
          `<section><h2 class="pre-kicker">The short answer</h2>\n${mdToHtml(p.shortAnswer)}</section>`,
          shortsHere.length ? sec("Short answers", `<p>${shortsHere.length === 1 ? "One short film" : `${shortsHere.length} short films`} on this question, about one minute each.</p>\n<ul>\n${shortsHere.map((x) => `<li>${escapeHtml(x.hookTitle)}</li>`).join("\n")}\n</ul>`) : "",
          ...parts,
          sec("Read the other side", list(p.otherSide || [])),
          sec("Read further", list(p.further || [])),
          sec("On the site", list(p.onSite || [])),
        ]),
      });
    }
  }
  console.log(`[prerender] wrote ${n} pages of the questions library (${q.roomLive ? "room live" : "all pending, noindex"})`);
  return n;
}

main().catch(err => {
  console.error("[prerender] failed:", err.message);
  // Don't fail the deploy — the SPA shell still works
  process.exit(0);
});
