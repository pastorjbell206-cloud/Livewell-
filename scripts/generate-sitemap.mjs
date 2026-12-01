#!/usr/bin/env node
/**
 * generate-sitemap.mjs
 *
 * Builds /sitemap.xml from the database. Runs before `vite build` so the file
 * lands in client/public/sitemap.xml and is copied into the deploy output.
 *
 * If DATABASE_URL is missing or unreachable at build time, falls back to a
 * minimal static sitemap so the build does not fail.
 */
import mysql from "mysql2/promise";
import fs from "node:fs";
import dotenv from "dotenv";
import { essayDate, loadEssayShelf, loadTakenDown } from "./lib/shelf.mjs";
import { liveQuestionPaths } from "./lib/questions.mjs";
import { supportSitemapPages } from "./lib/giving.mjs";

dotenv.config();

const BASE_URL = "https://www.livewellbyjamesbell.co";
const OUTPUT_PATH = "client/public/sitemap.xml";

// The static essay library (served by api/index.ts behind the live DB). These
// slugs resolve at /writing/:slug even though they aren't DB rows, so they
// belong in the sitemap. DB articles win on slug collision (merged below).
function loadStaticLibrary() {
  try {
    const raw = fs.readFileSync("content/static-library.generated.json", "utf8");
    return JSON.parse(raw).map(r => ({ slug: r.slug, updatedAt: r.updatedAt, createdAt: r.createdAt, publishedAt: r.publishedAt }));
  } catch {
    return [];
  }
}
const STATIC_ARTICLES = loadStaticLibrary();

// Honor the emergency-takedown blocklist (launch-gate P2): a slug in
// api/index.ts's TAKEN_DOWN set is never served from the static library, so
// its static copy must not be advertised. (DB rows under the same slug are
// unaffected, as in the API.) Parsed by scripts/lib/shelf.mjs; fails soft.
const TAKEN_DOWN = loadTakenDown();

/**
 * URLs vercel.json 301s away must never be advertised: a sitemap entry whose
 * URL redirects is an instruction the crawler can only disobey (the audit in
 * scripts/audit-canonicals.mjs walks what this file emits). Literal redirect
 * sources are enough — every essay/static collision is a literal source.
 */
function loadRedirectSources() {
  try {
    const cfg = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    return new Set(
      (cfg.redirects || [])
        .map((r) => r.source)
        .filter((s) => typeof s === "string" && !s.includes(":") && !s.includes("*") && !s.includes("("))
    );
  } catch {
    return new Set();
  }
}
const REDIRECT_SOURCES = loadRedirectSources();

// The essay shelf (client/src/lib/shelf.json): only public essays belong in
// the sitemap. Retired essays keep their URLs but answer with a noindex
// notice, so advertising them would only spend crawl budget on dead ends.
const SHELF = loadEssayShelf();

// `unpublished` holds the slugs of database rows the admin has unpublished.
// That is the takedown lever: the API 404s such a slug and never falls back to
// a static copy, so the sitemap must not advertise it either, even when it is
// a live shelf essay.
function mergeArticles(dbArticles, unpublished = new Set()) {
  const have = new Set((dbArticles || []).map(a => a.slug));
  const extra = STATIC_ARTICLES.filter(
    a => !have.has(a.slug) && !unpublished.has(a.slug) && !TAKEN_DOWN.has(a.slug)
  );
  const merged = [...(dbArticles || []), ...extra].filter(a => SHELF.isPublic(a.slug, essayDate(a)));
  // A public shelf essay is listed even when this build has no database row
  // for it (a rewrite stands alone; a no-DB build still knows the shelf), but
  // never when its row exists and has been unpublished.
  const listed = new Set(merged.map(a => a.slug));
  for (const e of SHELF.liveEssays()) {
    if (listed.has(e.slug) || unpublished.has(e.slug)) continue;
    const rewrite = SHELF.overrideRecords.get(e.slug);
    merged.push({ slug: e.slug, updatedAt: rewrite ? rewrite.updated : null });
  }
  // A rewrite's date is the essay's last change.
  return merged.map(a => {
    const rewrite = SHELF.overrideRecords.get(a.slug);
    return rewrite ? { ...a, updatedAt: rewrite.updated } : a;
  });
}

// The skeptic track is advertised only while every stop is an essay on the
// public shelf (SKEPTIC_TRACK_LIVE in client/src/lib/skepticTrack.ts, whose
// stops are read here the way scripts/validate-skeptic-track.mjs reads them).
function skepticTrackLive() {
  try {
    const src = fs.readFileSync("client/src/lib/skepticTrack.ts", "utf8");
    const slugs = [...src.matchAll(/slug:\s*(?:"([^"]+)"|null)/g)].map(m => m[1] ?? null);
    return slugs.length > 0 && slugs.every(s => s !== null && SHELF.isPublic(s));
  } catch {
    return false;
  }
}
const UNLISTED = new Set(skepticTrackLive() ? [] : ["/skeptic-track"]);

const STATIC_PAGES = [
  { url: "", priority: "1.0", changefreq: "weekly" },
  { url: "/writing", priority: "0.9", changefreq: "daily" },
  { url: "/books", priority: "0.9", changefreq: "weekly" },
  // LiveWell series ebooks (code-only product pages, not DB-backed).
  { url: "/skeptic-track", priority: "0.9", changefreq: "monthly" },
  { url: "/diagnostic", priority: "0.8", changefreq: "monthly" },
  { url: "/study", priority: "0.9", changefreq: "monthly" },
  { url: "/about", priority: "0.7", changefreq: "monthly" },
  { url: "/speaking", priority: "0.6", changefreq: "monthly" },
  { url: "/contact", priority: "0.5", changefreq: "monthly" },
  { url: "/connect", priority: "0.6", changefreq: "monthly" },
  { url: "/app", priority: "0.5", changefreq: "yearly" },
  { url: "/tools", priority: "0.6", changefreq: "monthly" },
  // The eight disciplines (/explore/<discipline>, pages/explore/).
  { url: "/explore/bible", priority: "0.8", changefreq: "weekly" },
  { url: "/explore/theology", priority: "0.8", changefreq: "weekly" },
  { url: "/explore/history", priority: "0.8", changefreq: "weekly" },
  { url: "/explore/apologetics", priority: "0.8", changefreq: "weekly" },
  { url: "/explore/culture", priority: "0.8", changefreq: "weekly" },
  { url: "/explore/questions", priority: "0.8", changefreq: "weekly" },
  { url: "/explore/living", priority: "0.8", changefreq: "weekly" },
  { url: "/explore/church", priority: "0.8", changefreq: "weekly" },
  { url: "/resources", priority: "0.7", changefreq: "monthly" },
  // (The /writing?pillar=, ?track= and ?series= listing variants are gone:
  // /writing is now the essay shelf, and those views canonicalize to it.)
  // Static content libraries (file-driven, no DB needed).
  { url: "/resources/context", priority: "0.9", changefreq: "weekly" },
  { url: "/resources/creeds", priority: "0.8", changefreq: "monthly" },
  { url: "/help", priority: "0.9", changefreq: "monthly" },
  { url: "/plans", priority: "0.8", changefreq: "monthly" },
  { url: "/plans/marriage", priority: "0.8", changefreq: "monthly" },
  { url: "/plans/anxiety", priority: "0.8", changefreq: "monthly" },
  { url: "/plans/grief", priority: "0.8", changefreq: "monthly" },
  { url: "/plans/whole-life", priority: "0.8", changefreq: "monthly" },
  { url: "/plans/deconstruction", priority: "0.85", changefreq: "monthly" },
  { url: "/plans/skeptic", priority: "0.85", changefreq: "monthly" },
  { url: "/plans/new-believer", priority: "0.85", changefreq: "monthly" },
  { url: "/life", priority: "0.85", changefreq: "weekly" },
  { url: "/life/assessment", priority: "0.8", changefreq: "monthly" },
  { url: "/family", priority: "0.75", changefreq: "monthly" },
  { url: "/family/devotions", priority: "0.75", changefreq: "monthly" },
  // Tonight's devotion: the address a parent opens each night. It forwards to
  // the day's devotion in the browser, and answers with its own page and head.
  { url: "/family/tonight", priority: "0.75", changefreq: "daily" },
  { url: "/family/catechism", priority: "0.7", changefreq: "monthly" },
  { url: "/family/reading-plans", priority: "0.7", changefreq: "monthly" },
  { url: "/answers", priority: "0.9", changefreq: "weekly" },
  { url: "/skeptics", priority: "0.85", changefreq: "monthly" },
  { url: "/topics", priority: "0.9", changefreq: "monthly" },
  { url: "/assessments", priority: "0.85", changefreq: "monthly" },
  { url: "/theology/history", priority: "0.75", changefreq: "monthly" },
  { url: "/theology/history/people", priority: "0.7", changefreq: "monthly" },
  { url: "/theology/questions", priority: "0.75", changefreq: "monthly" },
  { url: "/start", priority: "0.9", changefreq: "monthly" },
  { url: "/explore", priority: "0.8", changefreq: "monthly" },
  { url: "/start/quiz", priority: "0.6", changefreq: "monthly" },
  { url: "/tools/theology-quiz", priority: "0.6", changefreq: "monthly" },
  { url: "/tools/verse-finder", priority: "0.6", changefreq: "monthly" },
  { url: "/tools/prayer-generator", priority: "0.6", changefreq: "monthly" },
  { url: "/tools/family-devotions", priority: "0.65", changefreq: "monthly" },
  // ── Added by site-elevation QW-10: every indexable static route belongs here.
  // (Thank-you pages, redirect sources, /search, and device-local pages excluded.
  // A page folded by a vercel.json redirect leaves this list in the same change;
  // client/src/lib/site-structure.test.ts fails if a redirect source is listed.)
  // FAQ landing pages (built to win search)
  { url: "/faq/can-science-and-faith-coexist", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/catholic-vs-protestant", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/does-god-exist", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/is-the-bible-historically-accurate", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/what-denomination-should-i-join", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/what-do-christians-believe-about-hell", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/what-is-deconstruction", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/what-is-religious-trauma", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/why-are-people-leaving-church", priority: "0.8", changefreq: "monthly" },
  { url: "/faq/why-do-young-people-leave-church", priority: "0.8", changefreq: "monthly" },
  // Comparison pages
  { url: "/compare/baptist-vs-methodist", priority: "0.8", changefreq: "monthly" },
  { url: "/compare/calvinism-vs-arminianism", priority: "0.8", changefreq: "monthly" },
  { url: "/compare/catholic-vs-protestant", priority: "0.8", changefreq: "monthly" },
  { url: "/compare/evangelical-vs-mainline", priority: "0.8", changefreq: "monthly" },
  { url: "/compare/liturgical-vs-contemporary", priority: "0.8", changefreq: "monthly" },
  { url: "/compare/orthodox-vs-catholic", priority: "0.8", changefreq: "monthly" },
  // The three books on the /books shelf (client/src/lib/bookShelf.ts). The
  // off-shelf book pages stay reachable but are noindex and not listed.
  { url: "/books/believe", priority: "0.8", changefreq: "monthly" },
  { url: "/books/blind-spots", priority: "0.8", changefreq: "monthly" },
  { url: "/books/a-higher-allegiance", priority: "0.8", changefreq: "monthly" },
  // Justice / Disruption / Nation hubs
  { url: "/disruption/consistency", priority: "0.7", changefreq: "monthly" },
  // Church history James kept (linked from /study's church-history group).
  { url: "/justice/timeline", priority: "0.75", changefreq: "monthly" },
  { url: "/justice/witnesses", priority: "0.7", changefreq: "monthly" },
  { url: "/disruption/witnesses", priority: "0.7", changefreq: "monthly" },
  { url: "/nation", priority: "0.85", changefreq: "monthly" },
  { url: "/nation/state-of-the-american-church", priority: "0.9", changefreq: "monthly" },
  { url: "/nation/christian-nation", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/empire", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/policy", priority: "0.7", changefreq: "monthly" },
  { url: "/nation/render", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/scorecard", priority: "0.7", changefreq: "monthly" },
  { url: "/nation/theocracy", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/which-party", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/christian-nationalism", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/nationalism-history", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/power-and-church", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/progressive-captivity", priority: "0.8", changefreq: "monthly" },
  { url: "/nation/compassion-and-coercion", priority: "0.8", changefreq: "monthly" },
  // Theology section pages previously missing
  { url: "/theology/compare", priority: "0.75", changefreq: "monthly" },
  { url: "/theology/creeds", priority: "0.75", changefreq: "monthly" },
  { url: "/theology/glossary", priority: "0.7", changefreq: "monthly" },
  { url: "/theology/how-to-use", priority: "0.7", changefreq: "monthly" },
  { url: "/theology/passage", priority: "0.75", changefreq: "monthly" },
  { url: "/theology/traditions", priority: "0.75", changefreq: "monthly" },
  { url: "/theology/reading-the-bible", priority: "0.8", changefreq: "monthly" },
  { url: "/theology/which-view", priority: "0.7", changefreq: "monthly" },
  // Tools previously missing
  { url: "/tools/bible-on", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/bible-says", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/bible-study", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/conflict-guide", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/worry-journal", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/spiritual-gifts", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/prayer-planner", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/connection-planner", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/parent-teen-conversation", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/deep-bible", priority: "0.7", changefreq: "monthly" },
  { url: "/tools/emotional-health", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/financial-health", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/glossary", priority: "0.6", changefreq: "monthly" },
  { url: "/tools/life-audit", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/marriage-assessment", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/parenting-guide", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/parenting-verses", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/proverbs-31", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/quotes", priority: "0.6", changefreq: "monthly" },
  { url: "/tools/rule-of-life", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/scripture-memory", priority: "0.65", changefreq: "monthly" },
  { url: "/tools/wisdom-finder", priority: "0.7", changefreq: "monthly" },
  // Leadership instruments previously missing
  // Entry points, hubs, and misc previously missing
  { url: "/tools/which-lens", priority: "0.8", changefreq: "monthly" },
  { url: "/tools/test-the-case", priority: "0.8", changefreq: "monthly" },
  { url: "/downloads", priority: "0.75", changefreq: "weekly" },
  { url: "/study/bible", priority: "0.9", changefreq: "monthly" },
  { url: "/study/plans", priority: "0.8", changefreq: "monthly" },
  { url: "/academy", priority: "0.9", changefreq: "monthly" },
  { url: "/tracks", priority: "0.8", changefreq: "monthly" },
  { url: "/wisdom", priority: "0.8", changefreq: "monthly" },
  { url: "/how-tos", priority: "0.75", changefreq: "monthly" },
  { url: "/studyguides", priority: "0.8", changefreq: "monthly" },
  { url: "/subscribe", priority: "0.7", changefreq: "monthly" },
  // Support this work: listed only once giving is open (client/src/lib/giving.json). Held, this adds nothing.
  ...supportSitemapPages(),
  { url: "/resources/hard-issues-series", priority: "0.75", changefreq: "monthly" },
  // Legal
  { url: "/privacy", priority: "0.3", changefreq: "monthly" },
  { url: "/terms", priority: "0.3", changefreq: "monthly" },
  { url: "/accessibility", priority: "0.3", changefreq: "monthly" },
];
const LISTED_PAGES = STATIC_PAGES.filter(p => !UNLISTED.has(p.url));


/**
 * Article-style pages whose content lives as JSON in client/public rather than
 * the database: the Leadership Library and the Reading Scripture in Context
 * guides. Read from the generated manifests so this list never goes stale.
 */
function manifestPages() {
  const pages = [];
  const sources = [
    { file: "client/public/context/guides-index.json", key: "guides", prefix: "/resources/context/" },
    // The world portraits (/resources/context/world/:id), keyed by id.
    { file: "client/public/context/worlds-index.json", key: "worlds", slugField: "id", prefix: "/resources/context/world/" },
    { file: "client/public/life/domains-index.json", key: "domains", prefix: "/life/" },
    { file: "client/public/creeds/documents-index.json", key: "documents", prefix: "/resources/creeds/" },
    { file: "client/public/history/essays-index.json", key: "essays", prefix: "/theology/history/" },
    // Study-guide toolkits (/studyguides/:slug), home-disciplemaking Table
    // studies (/table/:slug), the How-To library (/how-tos/:slug), and the
    // read-online books (/read/:slug) — large surfaced libraries. Routes
    // confirmed in client/src/App.tsx; duplicates with STATIC_PAGES are removed
    // in buildXml.
    { file: "client/public/studyguides/index.json", key: "guides", prefix: "/studyguides/" },
    { file: "client/public/howtos/index.json", key: "articles", prefix: "/how-tos/" },
    // The contested-doctrine library (/theology/doctrine/:slug), manifest
    // from scripts/build-theology-index.mjs.
    { file: "client/public/theology/index.json", key: "docs", prefix: "/theology/doctrine/" },
    // (The Prophetic Justice / Disruption per-topic pages, /justice/topic/:slug
    // and /disruption/topic/:slug, are folded into the essay shelf and 301 in
    // vercel.json, so they are no longer listed.)
    // The 208 wisdom topics (/wisdom/:id) — "what the Bible says about X" pages,
    // rendered from client/public/wisdom/topics.json which keys by `id`.
    { file: "client/public/wisdom/topics.json", key: "topics", slugField: "id", prefix: "/wisdom/" },
    // The Topic Pathways (/pathways/:slug) — guided reading routes. Their
    // manifest is a bare array, handled by the Array.isArray fallback below.
    { file: "client/public/pathways/index.json", prefix: "/pathways/" },
    // Care plans (/plans/:slug), so a new plan is listed without an edit here,
    // and the Find Help care pages (/help/:slug): only registry entries with a
    // written page are routes.
    { file: "client/public/plans/plans-index.json", key: "plans", prefix: "/plans/" },
    { file: "client/public/needs/index.json", key: "needs", prefix: "/help/", filter: (e) => e.page === true },
    // A page per family devotion (/family/devotions/:id), from the family
    // index (scripts/build-family-index.mjs), which keys each row by `id`.
    { file: "client/public/family/index.json", key: "devotions", slugField: "id", prefix: "/family/devotions/" },
    // The topic pages (/topics/:slug), from the topics index
    // (scripts/build-topics-index.mjs).
    { file: "client/public/topics/index.json", key: "pages", prefix: "/topics/" },
  ];
  for (const s of sources) {
    try {
      const data = JSON.parse(fs.readFileSync(s.file, "utf8"));
      const items = Array.isArray(data) ? data : data[s.key] || [];
      for (const entry of items) {
        if (s.filter && !s.filter(entry)) continue;
        const slug = entry.slug || (s.slugField ? entry[s.slugField] : undefined);
        if (slug) pages.push({ url: `${s.prefix}${slug}`, priority: "0.75", changefreq: "monthly" });
      }
    } catch (err) {
      console.warn(`[sitemap] could not read ${s.file}: ${err.message}`);
    }
  }
  // The tracks and their sessions (/tracks/:slug, /tracks/:slug/:n), each
  // track's leader's guide when it has one (/tracks/:slug/leader) and the whole
  // track to print (/tracks/:slug/print), from the tracks index
  // (scripts/build-tracks-index.mjs).
  // The Academy's programs (/academy/:program), from client/public/academy/programs.json.
  if (fs.existsSync("client/public/academy/programs.json")) {
    for (const p of JSON.parse(fs.readFileSync("client/public/academy/programs.json", "utf8")).programs) pages.push({ url: `/academy/${p.slug}`, priority: "0.8", changefreq: "monthly" });
  }
  if (fs.existsSync("client/public/tracks/index.json")) {
    for (const t of JSON.parse(fs.readFileSync("client/public/tracks/index.json", "utf8")).tracks) {
      pages.push({ url: `/tracks/${t.slug}`, priority: "0.8", changefreq: "monthly" });
      for (const x of t.sessions) pages.push({ url: `/tracks/${t.slug}/${x.n}`, priority: "0.7", changefreq: "monthly" });
      if (t.leader) pages.push({ url: `/tracks/${t.slug}/leader`, priority: "0.6", changefreq: "monthly" });
      pages.push({ url: `/tracks/${t.slug}/print`, priority: "0.5", changefreq: "monthly" });
    }
  }

  // A page per Honest Answer (/answers/:slug). The answers are TypeScript
  // (client/src/data/answers.ts); their slugs are read from the source.
  try {
    const src = fs.readFileSync("client/src/data/answers.ts", "utf8");
    for (const m of src.matchAll(/\bslug:\s*"([a-z0-9-]+)"/g)) pages.push({ url: `/answers/${m[1]}`, priority: "0.8", changefreq: "monthly" });
  } catch (err) {
    console.warn(`[sitemap] could not read the Honest Answers: ${err.message}`);
  }
  // The questions library: live pages only (scripts/lib/questions.mjs); a
  // pending room, area or piece is noindex and never listed.
  try {
    for (const url of liveQuestionPaths()) pages.push({ url, priority: "0.8", changefreq: "monthly" });
  } catch (err) {
    console.warn(`[sitemap] could not read the questions library: ${err.message}`);
  }
  // The Study Bible: every book, every chapter, the eleven acts of the story,
  // and the doctrine pages (client/public/bible/*).
  try {
    const books = JSON.parse(fs.readFileSync("client/public/bible/books.json", "utf8"));
    for (const b of books) {
      pages.push({ url: `/study/bible/${b.slug}`, priority: "0.8", changefreq: "monthly" });
      for (let c = 1; c <= b.chapters; c++) pages.push({ url: `/study/bible/${b.slug}/${c}`, priority: "0.7", changefreq: "monthly" });
    }
    pages.push({ url: "/study/bible/story", priority: "0.9", changefreq: "monthly" });
    for (const a of JSON.parse(fs.readFileSync("client/public/bible/story.json", "utf8")).acts)
      pages.push({ url: `/study/bible/story/${a.id}`, priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/bible/search", priority: "0.6", changefreq: "monthly" });
    pages.push({ url: "/study/how-to-study", priority: "0.8", changefreq: "monthly" });
    // The book pages explored across the whole Bible (scripts/lib/bible-explore.mjs).
    pages.push({ url: "/study/timeline", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/atlas", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/words", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/hard-passages", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/books-at-a-glance", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/key-chapters", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/themes", priority: "0.8", changefreq: "monthly" });
    // The word finder. A word's own page (/study/word/<strong>, some 17,000 of them) is noindex and not listed.
    pages.push({ url: "/study/word", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/cross-references", priority: "0.8", changefreq: "monthly" });
    // The Bible Explorer: the map, and each stop once it is finished (a stop
    // still being drawn has no link and no place in the sitemap).
    // Bible films: every finished film, for every reader (the films themselves are listed below).
    pages.push({ url: "/study/films", priority: "0.9", changefreq: "weekly" });
    pages.push({ url: "/study/explorer", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/explorer/pauls-travels", priority: "0.7", changefreq: "monthly" });
    pages.push({ url: "/study/explorer/abrahams-road", priority: "0.7", changefreq: "monthly" });
    if (fs.existsSync("client/public/explorer/index.json"))
      for (const st of JSON.parse(fs.readFileSync("client/public/explorer/index.json", "utf8")).stops)
        if (st.status === "finished") pages.push({ url: `/study/explorer/${st.slug}`, priority: "0.7", changefreq: "monthly" });
    if (fs.existsSync("client/public/explorer/index.json"))
      for (const f of JSON.parse(fs.readFileSync("client/public/explorer/index.json", "utf8")).films || [])
        if (f.status === "finished") pages.push({ url: `/study/explorer/watch/${f.slug}`, priority: "0.7", changefreq: "monthly" });
    // The films remade from James's essays and sermons, each on its own watch page (scripts/build-shorts.mjs).
    if (fs.existsSync("client/src/data/remakes.json"))
      for (const f of JSON.parse(fs.readFileSync("client/src/data/remakes.json", "utf8")).remakes) pages.push({ url: `/study/films/watch/${f.slug}`, priority: "0.6", changefreq: "monthly" });
    pages.push({ url: "/study/bible/doctrines", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/bible/guides", priority: "0.8", changefreq: "monthly" });
    pages.push({ url: "/study/bible/guides/whole-story-2027", priority: "0.8", changefreq: "monthly" });
    if (fs.existsSync("client/public/bible/guides/index.json"))
      for (const g of JSON.parse(fs.readFileSync("client/public/bible/guides/index.json", "utf8")).groups)
        for (const x of g.guides) if (fs.existsSync(`client/public/bible/guides/${x.id}.json`)) pages.push({ url: `/study/bible/guides/${x.id}`, priority: "0.7", changefreq: "monthly" });
    for (const d of JSON.parse(fs.readFileSync("client/public/bible/doctrines.json", "utf8")).doctrines)
      pages.push({ url: `/study/bible/doctrines/${d.id}`, priority: "0.7", changefreq: "monthly" });
  } catch (err) {
    console.warn(`[sitemap] could not read the Study Bible: ${err.message}`);
  }
  return pages;
}

function urlEntry(loc, lastmod, changefreq, priority) {
  let entry = "  <url>\n";
  entry += `    <loc>${loc}</loc>\n`;
  if (lastmod) entry += `    <lastmod>${lastmod}</lastmod>\n`;
  entry += `    <changefreq>${changefreq}</changefreq>\n`;
  entry += `    <priority>${priority}</priority>\n`;
  entry += "  </url>\n";
  return entry;
}

const SHELF_BOOK_SLUGS = new Set(["a-higher-allegiance", "blind-spots", "believe"]);

function buildXml(staticPages, articles, books, readingPaths) {
  // De-duplicate by URL (a few study-guide slugs appear in both STATIC_PAGES and
  // the studyguides manifest). First occurrence wins, so the curated static
  // entries keep their higher priority.
  const seen = new Set();
  const allStatic = [...staticPages, ...manifestPages()].filter((p) => {
    if (seen.has(p.url)) return false;
    seen.add(p.url);
    return true;
  });
  // A URL vercel.json 301s away, or one whose canonical is another URL
  // (query strings), must never be advertised.
  let excluded = 0;
  const advertisable = (path) => {
    if (path.includes("?") || REDIRECT_SOURCES.has(path)) {
      excluded += 1;
      return false;
    }
    return true;
  };
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const page of allStatic) {
    if (!advertisable(page.url)) continue;
    xml += urlEntry(`${BASE_URL}${page.url}`, null, page.changefreq, page.priority);
  }
  for (const a of articles) {
    if (!advertisable(`/writing/${a.slug}`)) continue;
    const when = a.updatedAt ? new Date(a.updatedAt) : null;
    const lastmod = when && !Number.isNaN(when.getTime()) ? when.toISOString().split("T")[0] : null;
    xml += urlEntry(`${BASE_URL}/writing/${a.slug}`, lastmod, "monthly", "0.8");
  }
  for (const b of books) {
    // Database books that are not on the /books shelf are noindex pages.
    if (!SHELF_BOOK_SLUGS.has(b.slug)) continue;
    const lastmod = new Date(b.updatedAt).toISOString().split("T")[0];
    if (!advertisable(`/books/${b.slug}`)) continue;
    xml += urlEntry(`${BASE_URL}/books/${b.slug}`, lastmod, "monthly", "0.7");
  }
  for (const p of readingPaths) {
    const lastmod = new Date(p.updatedAt).toISOString().split("T")[0];
    if (!advertisable(`/reading-paths/${p.slug}`)) continue;
    xml += urlEntry(`${BASE_URL}/reading-paths/${p.slug}`, lastmod, "monthly", "0.7");
  }
  if (excluded > 0) console.log(`[sitemap] excluded ${excluded} redirect-source or query-string URLs`);
  xml += "</urlset>\n";
  return xml;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("[sitemap] DATABASE_URL not set — essay URLs will be MISSING from the sitemap.");
    if (process.env.VERCEL_ENV === "production") {
      // Production without build-time DB: ship the static + library + static-
      // essay sitemap (richer than the old fallback) but say so LOUDLY.
      // The full fix is one Vercel toggle: expose DATABASE_URL to the BUILD
      // environment. Do not let this warning become furniture.
      console.error("[sitemap] PRODUCTION build without DATABASE_URL — DB essay/book URLs are missing from the sitemap. Expose DATABASE_URL to the build environment in Vercel settings.");
    }
    // Preview/local/CI builds proceed with the static fallback — a preview
    // does not need essay URLs, and hard-failing here is what turned every
    // branch deploy red.
    console.error("[sitemap] writing static fallback (non-production build without a database).");
    const xml = buildXml(LISTED_PAGES, mergeArticles([]), [], []);
    fs.writeFileSync(OUTPUT_PATH, xml);
    return;
  }

  let conn;
  try {
    conn = await mysql.createConnection({
      uri: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: true },
    });
  } catch (err) {
    console.warn(`[sitemap] DB connect failed (${err.message}) — writing fallback sitemap`);
    fs.writeFileSync(OUTPUT_PATH, buildXml(LISTED_PAGES, mergeArticles([]), [], []));
    return;
  }

  try {
    const [articles] = await conn.query(
      // CHAR_LENGTH guard keeps catalog stubs (a title over a ~40-word abstract,
      // no essay behind it) out of the sitemap so search engines never index
      // them — see docs/audit-corpus/. Real essays clear 600 chars easily.
      "SELECT slug, updatedAt, createdAt, publishedAt FROM posts WHERE published = true AND CHAR_LENGTH(body) >= 600 ORDER BY updatedAt DESC"
    );
    const [unpublishedRows] = await conn.query("SELECT slug FROM posts WHERE published = false");
    const unpublished = new Set(unpublishedRows.map(r => r.slug));
    const [books] = await conn.query(
      "SELECT slug, updatedAt FROM books WHERE published = true AND slug IS NOT NULL ORDER BY updatedAt DESC"
    );

    let readingPaths = [];
    try {
      const [paths] = await conn.query(
        "SELECT slug, updatedAt FROM reading_paths WHERE published = true ORDER BY updatedAt DESC"
      );
      readingPaths = paths;
    } catch {
      // table may not exist on legacy DBs — skip silently
    }

    const xml = buildXml(LISTED_PAGES, mergeArticles(articles, unpublished), books, readingPaths);
    fs.writeFileSync(OUTPUT_PATH, xml);

    console.log("[sitemap] generated");
    console.log(`  static: ${LISTED_PAGES.length}`);
    console.log(`  articles: ${articles.length} in the database, ${mergeArticles(articles, unpublished).length} public (shelf + latest)`);
    console.log(`  books: ${books.length}`);
    console.log(`  reading paths: ${readingPaths.length}`);
    console.log(`  written to: ${OUTPUT_PATH}`);
  } finally {
    await conn.end();
  }
}

main().catch(err => {
  console.error("");
  console.error("╔════════════════════════════════════════════════════════════════╗");
  console.error("║ [sitemap] DATABASE UNREACHABLE — essay URLs are MISSING from    ║");
  console.error("║ the sitemap. On a production deploy this is a hard failure:     ║");
  console.error("║ shipping an essay-less sitemap silently de-indexes the library. ║");
  console.error("╚════════════════════════════════════════════════════════════════╝");
  console.error("[sitemap] cause:", err.message);
  if (process.env.VERCEL_ENV === "production") {
    console.error("[sitemap] PRODUCTION build proceeding with the static fallback — expose DATABASE_URL to the build environment in Vercel settings to restore DB essay/book URLs.");
  }
  // Write the static fallback (static routes + library manifests + the static
  // essay library) so the build can proceed.
  fs.writeFileSync(OUTPUT_PATH, buildXml(LISTED_PAGES, mergeArticles([]), [], []));
  process.exit(0);
});
