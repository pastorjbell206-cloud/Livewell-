/**
 * The simplified site James approved on 2026-10-12, held in place:
 *
 * - every folded page is one permanent hop in vercel.json, the apex-host rule
 *   runs first, and no redirect lands on another redirect;
 * - App.tsx answers each folded route with a client stub that makes the same
 *   move, so in-app links and `pnpm dev` behave like production;
 * - what James asked to keep never redirects: the Study Bible, church history,
 *   the creeds, the context guides, the downloads, /nation, Find Help, the
 *   ministry pages, and every tool in the /tools registry;
 * - the crawl surfaces (sitemap, prerendered heads, llms.txt, the nav) never
 *   advertise a URL that only redirects.
 */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { SITE_NAV_GROUPS, HELP_LINK, LIBRARY_LINK, SEARCH_SHORTCUTS } from "./siteNav";
import { DOORS, allEntries } from "./siteCatalog";
import { SHELF_ESSAYS, isPublicEssay } from "./shelf";

const ROOT = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

interface Rule {
  source: string;
  destination: string;
  permanent?: boolean;
  statusCode?: number;
  has?: { type: string; value: string }[];
}
const RULES: Rule[] = JSON.parse(read("vercel.json")).redirects;
const PATH_RULES = RULES.filter((r) => !r.has);

/** A vercel.json source pattern (:param, :param*, (.*)) as a regex. */
function sourceRegex(source: string): RegExp {
  const body = source
    .split(/(:[A-Za-z0-9_]+\*?|\(\.\*\))/)
    .filter(Boolean)
    .map((t) => {
      if (t === "(.*)" || (t.startsWith(":") && t.endsWith("*"))) return ".*";
      if (t.startsWith(":")) return "[^/]+";
      return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
  return new RegExp(`^${body}/?$`);
}
const SOURCE_RX = PATH_RULES.map((r) => ({ rule: r, rx: sourceRegex(r.source) }));
const redirectFor = (url: string) => SOURCE_RX.find(({ rx }) => rx.test(url.split(/[?#]/)[0]))?.rule;

const APP = read("client/src/App.tsx");
const ROUTE_COMPONENT = new Map(
  Array.from(APP.matchAll(/<Route path="([^"]+)" component=\{(\w+)\}/g), (m) => [m[1], m[2]] as const)
);
const STUB_TARGET = new Map(
  Array.from(APP.matchAll(/const (\w+Redirect) = redirectTo\("([^"]+)"\);/g), (m) => [m[1], m[2]] as const)
);
const ROUTES = Array.from(APP.matchAll(/<Route\s+path="([^"]+)"/g), (m) => m[1]);

/** The pages folded in this pass, and where each one now lives. */
const FOLDED: Record<string, string> = {
  "/library": "/writing",
  "/article-collections": "/writing",
  "/reading-paths": "/writing",
  "/pathways": "/writing",
  "/pillars": "/writing",
  "/map": "/writing",
  "/framework": "/writing",
  "/living-well": "/writing",
  "/exile": "/writing?section=after-christendom",
  "/post-christian": "/writing?section=after-christendom",
  "/after-christendom": "/writing?section=after-christendom",
  "/justice": "/writing",
  "/justice/posture": "/writing",
  "/justice/glossary": "/writing",
  "/justice/topic/:slug": "/writing",
  "/lament": "/studyguides/lament",
  "/disruption": "/writing?section=faith-and-power",
  "/disruption/posture": "/writing?section=faith-and-power",
  "/disruption/glossary": "/writing?section=faith-and-power",
  "/disruption/questions": "/writing?section=faith-and-power",
  "/disruption/topic/:slug": "/writing?section=faith-and-power",
  "/capture-by-the-right": "/writing?section=faith-and-power",
  "/capture-by-the-left": "/writing?section=faith-and-power",
  "/reading-scripture-past-our-politics": "/writing?section=faith-and-power",
  "/theology": "/study",
  "/theology/paths": "/study",
  "/historic-faith": "/study",
  "/theology/biblical": "/study/bible/story",
  "/theology/hermeneutics": "/study/bible/guides",
  "/theology/explorer": "/study/bible/doctrines",
  "/faq": "/answers",
  // The audit of 2026-12-02 (task 8): each old question page goes to its Honest Answer, or,
  // where none asks the same thing, to the live page that does.
  "/faq/can-science-and-faith-coexist": "/answers/do-i-have-to-choose-between-faith-and-science",
  "/faq/does-god-exist": "/answers/does-god-actually-exist",
  "/faq/is-the-bible-historically-accurate": "/answers/why-would-anyone-trust-the-bible",
  "/faq/what-do-christians-believe-about-hell": "/answers/is-hell-forever-or-does-it-end",
  "/faq/what-is-deconstruction": "/answers/what-happens-after-deconstruction",
  "/faq/why-are-people-leaving-church": "/answers/done-with-church-but-not-jesus",
  "/faq/why-do-young-people-leave-church": "/answers/when-your-teenager-says-they-dont-believe",
  "/faq/what-denomination-should-i-join": "/theology/traditions",
  "/faq/catholic-vs-protestant": "/theology/traditions",
  "/faq/what-is-religious-trauma": "/help/church-hurt",
  "/honest-questions": "/answers",
  "/doubt": "/answers",
  "/substack": "/subscribe",
  "/work-with-james": "/speaking",
  // James, 2026-11-18: the short address for his bios.
  "/james": "/connect",
  // The no-decision cleanup (U06): the pre-elevation family and marriage hubs,
  // and the six crisis landings that duplicated a Find Help page.
  "/for-families": "/family",
  "/parenting": "/family",
  "/marriage": "/help/marriage",
  "/grief": "/help/grief",
  "/faith-crisis": "/help/doubt",
  "/marriage-crisis": "/help/marriage",
  "/parenting-help": "/help/parenting",
  "/deconstruction": "/help/deconstructing",
  "/church-hurt": "/help/church-hurt",
  // James, 2026-11-17: no membership; the author page folds into About; and
  // the old pastors' addresses stay on this site (the Pastors Connection
  // Network is kept outside it).
  "/membership": "/subscribe",
  "/authors/:slug": "/about",
  "/pastoral-burnout": "/help/pastors",
  "/sermon-series": "/study",
  "/pastors": "/resources",
  "/for-pastors": "/resources",
  "/for-leaders": "/resources",
  "/the-pastoral-angle": "/resources",
  "/pastors-resource-wall": "/resources",
};

/** Kept routes: James asked for these to stay, or other kept pages depend on them. */
const KEPT = [
  "/",
  "/study",
  "/study/bible",
  "/study/bible/genesis",
  "/study/bible/genesis/1",
  "/study/bible/story",
  "/study/bible/doctrines",
  "/study/bible/guides",
  "/study/bible/guides/whole-story-2027",
  "/theology/history",
  "/theology/history/the-reformation",
  "/theology/glossary",
  "/theology/traditions",
  "/theology/search",
  "/justice/timeline",
  "/justice/witnesses",
  "/disruption/witnesses",
  "/theology/doctrine/god-and-trinity",
  "/theology/creeds",
  "/theology/how-to-use",
  "/theology/compare",
  "/theology/passage",
  "/resources/creeds",
  "/resources/context",
  "/resources/context/sample",
  "/downloads",
  "/resources/hard-issues-series",
  "/studyguides",
  "/tools",
  "/nation",
  "/help",
  "/life",
  "/life/assessment",
  "/writing",
  "/answers",
  "/books",
  "/about",
  "/speaking",
  "/contact",
  "/subscribe",
];

/** Every tool listed in the /tools registry. */
const TOOL_HREFS = Array.from(read("client/src/lib/toolsList.ts").matchAll(/^\s+href: "([^"]+)",$/gm), (m) => m[1]);

describe("vercel.json redirects", () => {
  it("sends both former hosts to the canonical apex in one 301 hop", () => {
    const hostRules = RULES.filter((r) => r.has);
    expect(hostRules).toHaveLength(2);
    expect(hostRules.map((r) => r.has)).toEqual([
      [{ type: "host", value: "livewellbyjamesbell.co" }],
      [{ type: "host", value: "www.livewellbyjamesbell.co" }],
    ]);
    expect(RULES[0].source).toBe("/(.*)");
    expect(RULES[1].source).toBe("/(.*)");
    for (const rule of hostRules) {
      expect(rule.statusCode).toBe(301);
      expect(rule.destination.startsWith("https://readlivewell.com")).toBe(true);
      expect(rule.destination).not.toContain("livewellbyjamesbell");
    }
    expect(hostRules.some((r) => r.has?.some((h: { value: string }) => h.value === "readlivewell.com"))).toBe(false);
  });

  it("folds each page in one permanent hop", () => {
    for (const [source, destination] of Object.entries(FOLDED)) {
      const rule = PATH_RULES.find((r) => r.source === source);
      expect(rule, source).toBeTruthy();
      expect(rule!.destination, source).toBe(destination);
      expect(rule!.permanent, source).toBe(true);
    }
  });

  it("keeps every path redirect on this site", () => {
    // No old address sends a visitor to another site (James, 2026-11-17).
    const offSite = PATH_RULES.filter((r) => !r.destination.startsWith("/")).map((r) => `${r.source} -> ${r.destination}`);
    expect(offSite).toEqual([]);
  });

  it("never lands on another redirect", () => {
    const chains = PATH_RULES.filter((r) => r.destination.startsWith("/") && redirectFor(r.destination)).map(
      (r) => `${r.source} -> ${r.destination} -> ${redirectFor(r.destination)!.destination}`
    );
    expect(chains).toEqual([]);
  });

  it("sends an old essay URL only to an essay that is on the shelf", () => {
    // A redirect that lands on a retired or pending essay spends the old
    // URL's reader (and its link equity) on a noindex notice. Point it at a
    // live shelf essay, a /writing section, or another live page instead.
    const offShelf = PATH_RULES.filter((r) => {
      const m = r.destination.match(/^\/writing\/([a-z0-9-]+)$/);
      return m !== null && !isPublicEssay(m[1]);
    }).map((r) => `${r.source} -> ${r.destination}`);
    expect(offShelf).toEqual([]);
  });

  it("never redirects a shelf essay's own URL, so it can come back with one line", () => {
    const shadowed = SHELF_ESSAYS.map((e) => `/writing/${e.slug}`).filter((u) => redirectFor(u));
    expect(shadowed).toEqual([]);
  });

  it("lists each source once", () => {
    const seen = new Set<string>();
    const dups = PATH_RULES.map((r) => r.source).filter((s) => (seen.has(s) ? true : (seen.add(s), false)));
    expect(dups).toEqual([]);
  });

  it("never redirects what James kept, or any tool in the /tools registry", () => {
    expect(TOOL_HREFS.length).toBeGreaterThan(20);
    const redirected = [...KEPT, ...TOOL_HREFS].filter((u) => redirectFor(u)).map((u) => `${u} -> ${redirectFor(u)!.destination}`);
    expect(redirected).toEqual([]);
  });
});

describe("App.tsx", () => {
  it("answers every folded route with a client stub that makes the same move", () => {
    for (const [source, destination] of Object.entries(FOLDED)) {
      const component = ROUTE_COMPONENT.get(source);
      expect(component, source).toMatch(/Redirect$/);
      expect(STUB_TARGET.get(component!), source).toBe(destination);
    }
  });

  it("routes /speaking and /contact to real pages", () => {
    expect(ROUTE_COMPONENT.get("/speaking")).toBe("Speaking");
    expect(ROUTE_COMPONENT.get("/contact")).toBe("Contact");
  });

  it("routes /connect to its own page, in the About menu and the footer (James, 2026-11-17)", () => {
    expect(ROUTE_COMPONENT.get("/connect")).toBe("Connect");
    const about = SITE_NAV_GROUPS.find((g) => g.title === "About")!;
    expect(about.links.find((l) => l.href === "/connect")?.primary).toBe(true);
  });

  it("keeps the route table above the smoke test's floor", () => {
    expect(ROUTES.length).toBeGreaterThan(200);
  });
});

describe("crawl surfaces", () => {
  it("the sitemap lists no redirect source, and lists the new pages", () => {
    const src = read("scripts/generate-sitemap.mjs");
    const block = src.slice(src.indexOf("const STATIC_PAGES = ["), src.indexOf("];", src.indexOf("const STATIC_PAGES = [")));
    const urls = Array.from(block.matchAll(/\{ url: "([^"]*)"/g), (m) => m[1]).filter(Boolean);
    expect(urls.filter((u) => redirectFor(u))).toEqual([]);
    for (const u of ["/study", "/speaking", "/contact", "/about", "/subscribe"]) expect(urls, u).toContain(u);
    const prefixes = Array.from(src.matchAll(/prefix: "([^"]+)"/g), (m) => m[1]);
    expect(prefixes.filter((p) => redirectFor(`${p}sample`))).toEqual([]);
  });

  it("prerendered heads are not written for redirect sources", () => {
    const src = read("scripts/prerender-heads.mjs");
    const block = src.slice(src.indexOf("const STATIC_PAGES = ["), src.indexOf("\n];", src.indexOf("const STATIC_PAGES = [")));
    const paths = Array.from(block.matchAll(/^ {4}path: "([^"]*)",$/gm), (m) => m[1]).filter(Boolean);
    expect(paths.length).toBeGreaterThan(10);
    expect(paths.filter((p) => redirectFor(p))).toEqual([]);
    const routes = Array.from(src.matchAll(/route: "([^"]+)"/g), (m) => m[1]);
    expect(routes.filter((r) => redirectFor(`${r}sample`))).toEqual([]);
  });

  it("llms.txt points only at live pages", () => {
    const urls = Array.from(read("client/public/llms.txt").matchAll(/https:\/\/readlivewell\.com(\/[^\s)]*)/g), (m) => m[1]);
    expect(urls.length).toBeGreaterThan(15);
    const bad = urls.filter((u) => {
      const file = path.join(ROOT, "client/public", u);
      if (fs.existsSync(file) && fs.statSync(file).isFile()) return false;
      // The essay feed is answered by the API through a rewrite in vercel.json, not by a page.
      if (u === "/rss.xml") return !JSON.parse(read("vercel.json")).rewrites.some((r: { source: string }) => r.source === "/rss.xml");
      return Boolean(redirectFor(u)) || !ROUTES.some((r) => sourceRegex(r).test(u));
    });
    expect(bad).toEqual([]);
    for (const u of ["/study", "/writing", "/books", "/resources", "/about", "/speaking", "/contact"]) expect(urls, u).toContain(u);
  });

  it("live pages link no folded page, so a reader never takes the extra hop", () => {
    // Routed pages (lazy-imported by App.tsx) and the shared components they
    // render. A link to a folded source lands one hop later, sometimes under
    // the wrong label; point it at the page the fold now lands on.
    const routed = new Set(Array.from(APP.matchAll(/import\("\.\/([^"]+)"\)/g), (m) => `client/src/${m[1]}`));
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const f of fs.readdirSync(path.join(ROOT, dir))) {
        const rel = `${dir}/${f}`;
        if (fs.statSync(path.join(ROOT, rel)).isDirectory()) walk(rel);
        else if (/\.tsx$/.test(f) && !/\.test\./.test(f)) files.push(rel);
      }
    };
    walk("client/src/components");
    walk("client/src/pages");
    const folded = new Set(Object.keys(FOLDED).filter((k) => !k.includes(":")));
    const hits: string[] = [];
    for (const rel of files) {
      if (rel.startsWith("client/src/pages/") && !routed.has(rel.replace(/\.tsx$/, ""))) continue;
      const src = read(rel);
      for (const m of src.matchAll(/href[=:]\s*\{?\s*["'`](\/[^"'`$\s?#]*)/g)) {
        if (folded.has(m[1])) hits.push(`${rel}: ${m[1]}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("the nav and the catalogue link nothing that only redirects", () => {
    const links = [
      ...SITE_NAV_GROUPS.flatMap((g) => g.links),
      HELP_LINK,
      LIBRARY_LINK,
      ...SEARCH_SHORTCUTS,
      ...allEntries().map((e) => ({ label: e.name, href: e.href })),
    ].filter((l) => l.href.startsWith("/"));
    expect(links.filter((l) => redirectFor(l.href)).map((l) => l.href)).toEqual([]);
  });

  it("never redirects a door's page James chose on 2026-11-18, the Everything page, or /resources", () => {
    // The seven doors' own pages, /explore (once a redirect to /writing, now
    // the one page of everything), /books, and /resources.
    const pages = [...DOORS.map((d) => d.page.href), "/explore", "/books", "/resources"];
    expect(pages).toEqual(["/study", "/theology/history", "/topics", "/family", "/tools", "/writing", "/about", "/explore", "/books", "/resources"]);
    expect(pages.filter((u) => redirectFor(u))).toEqual([]);
  });
});
