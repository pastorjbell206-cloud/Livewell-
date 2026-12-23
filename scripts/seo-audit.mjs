#!/usr/bin/env node
/**
 * Read every address in the sitemap as a search engine first sees it (the
 * prerendered HTML in dist/public, no JavaScript) and report what is wrong,
 * by name. Run after `pnpm run sitemap && pnpm run build && pnpm run prerender`.
 *
 *   node scripts/seo-audit.mjs            a summary
 *   node scripts/seo-audit.mjs --json F   every finding, written to F
 *   node scripts/seo-audit.mjs --check    exit 1 when a rule that must hold does not
 *
 * It says what the page carries. It cannot say what Google has indexed or
 * how a page ranks: only Search Console can (docs/growth/owner-steps.md).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist/public");
const SITE = "https://readlivewell.com";
const args = process.argv.slice(2);
const jsonTo = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;

const decode = (s) => s.replace(/&#39;|&#x27;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const norm = (p) => decode(p).split(/[?#]/)[0].replace(/\/+$/, "") || "/";
const attr = (tag, name) => new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1];
const fileFor = (p) => (p === "/" ? path.join(DIST, "index.html") : path.join(DIST, p, "index.html"));

const sitemap = fs.readFileSync([path.join(DIST, "sitemap.xml"), path.join(ROOT, "client/public/sitemap.xml")].find((f) => fs.existsSync(f)), "utf8");
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({ loc: decode(/<loc>([^<]+)/.exec(m[1])[1]), lastmod: /<lastmod>([^<]+)/.exec(m[1])?.[1] }));
const redirects = new Map((JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8")).redirects ?? []).filter((r) => !r.has && !/[:(*]/.test(r.source)).map((r) => [r.source.replace(/\/+$/, "") || "/", r.destination]));

const pages = new Map();
for (const { loc, lastmod } of entries) {
  const p = norm(loc.replace(SITE, "") || "/");
  const f = fileFor(p);
  if (!fs.existsSync(f)) {
    pages.set(p, { p, missing: true });
    continue;
  }
  const html = fs.readFileSync(f, "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  const body = html.slice(html.indexOf("<body")).replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/g, " ");
  // The page's own part: what the prerender wrote, without the shell's menu and foot.
  const from = body.search(/class="[^"]*(prerender-content|home-hero)/);
  const foot = body.search(/class="lw-shell-foot/);
  const own = from > -1 ? body.slice(from, foot > from ? foot : undefined) : body;
  const ld = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      for (const x of Array.isArray(j) ? j : (j["@graph"] ?? [j])) ld.push(x);
    } catch {
      ld.push({ "@type": "INVALID" });
    }
  }
  const links = (s) => [...s.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => decode(m[1])).filter((h) => h.startsWith("/") || h.startsWith(SITE)).map((h) => norm(h.replace(SITE, "") || "/"));
  pages.set(p, {
    p,
    lastmod,
    title: decode(/<title>([^<]*)/.exec(head)?.[1] ?? ""),
    desc: decode(attr(/<meta[^>]*name="description"[^>]*>/.exec(head)?.[0] ?? "", "content") ?? ""),
    canonical: attr(/<link[^>]*rel="canonical"[^>]*>/.exec(head)?.[0] ?? "", "href"),
    noindex: /<meta[^>]*name="robots"[^>]*noindex/.test(head),
    h1: (body.match(/<h1\b/g) ?? []).length,
    words: own.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length,
    out: [...new Set(links(own))].filter((x) => x !== p),
    ld,
  });
}

const all = [...pages.values()];
const ok = all.filter((x) => !x.missing);
const dup = (key) => {
  const by = new Map();
  for (const x of ok) if (x[key]) by.set(x[key], [...(by.get(x[key]) ?? []), x.p]);
  return [...by].filter(([, v]) => v.length > 1).map(([k, v]) => ({ value: k, pages: v }));
};
const inbound = new Map(ok.map((x) => [x.p, 0]));
for (const x of ok) for (const t of x.out) if (inbound.has(t)) inbound.set(t, inbound.get(t) + 1);
const typed = (t) => ok.flatMap((x) => x.ld.filter((d) => [].concat(d["@type"]).includes(t)).map((d) => ({ p: x.p, d })));

const found = {
  "in the sitemap, not built": all.filter((x) => x.missing).map((x) => x.p),
  "in the sitemap, but noindex": ok.filter((x) => x.noindex).map((x) => x.p),
  "in the sitemap, but redirected": ok.filter((x) => redirects.has(x.p)).map((x) => x.p),
  "no title": ok.filter((x) => !x.title).map((x) => x.p),
  "no description": ok.filter((x) => !x.desc).map((x) => x.p),
  "canonical is not the page itself": ok.filter((x) => norm((x.canonical ?? "").replace(SITE, "") || "/") !== x.p || !x.canonical?.startsWith(SITE)).map((x) => `${x.p} -> ${x.canonical}`),
  "no h1, or more than one": ok.filter((x) => x.h1 !== 1).map((x) => `${x.p} (${x.h1})`),
  "structured data does not parse": ok.filter((x) => x.ld.some((d) => d["@type"] === "INVALID")).map((x) => x.p),
  "links to an address that redirects": ok.flatMap((x) => x.out.filter((t) => redirects.has(t)).map((t) => `${x.p} -> ${t}`)),
  "shared titles": dup("title").map((d) => `${d.value} (${d.pages.length}): ${d.pages.slice(0, 3).join(", ")}`),
  "shared descriptions": dup("desc").map((d) => `${d.value.slice(0, 70)} (${d.pages.length}): ${d.pages.slice(0, 3).join(", ")}`),
  "title over 65 characters": ok.filter((x) => x.title.length > 65).map((x) => `${x.title.length} ${x.p}`),
  "description under 70 or over 165": ok.filter((x) => x.desc && (x.desc.length < 70 || x.desc.length > 165)).map((x) => `${x.desc.length} ${x.p}`),
  "fewer than 100 words of its own": ok.filter((x) => x.words < 100).map((x) => `${x.words} ${x.p}`),
  "no other page's text links to it": ok.filter((x) => x.p !== "/" && inbound.get(x.p) === 0).map((x) => x.p),
  "its text links nowhere": ok.filter((x) => x.out.length === 0).map((x) => x.p),
  "a video with no upload date": typed("VideoObject").filter(({ d }) => !d.uploadDate).map(({ p, d }) => `${p}: ${d.name}`),
  "no lastmod": ok.filter((x) => !x.lastmod).map((x) => x.p),
};
/** Rules that must hold on every build. The rest are for a person to weigh. */
const MUST = ["in the sitemap, not built", "in the sitemap, but noindex", "in the sitemap, but redirected", "no title", "no description", "canonical is not the page itself", "structured data does not parse", "a video with no upload date"];

const kinds = {};
for (const x of ok) {
  const k = x.p.split("/").slice(1, 3).join("/").replace(/^(study\/bible|writing|questions|answers|topics|wisdom|tracks|family|studyguides|theology|life|help|how-tos|plans).*/, "$1") || "/";
  kinds[k] = (kinds[k] ?? 0) + 1;
}
const types = {};
for (const x of ok) for (const d of x.ld) for (const t of [].concat(d["@type"])) types[t] = (types[t] ?? 0) + 1;

console.log(`[seo-audit] ${all.length} addresses in the sitemap, ${ok.length} read`);
for (const [k, v] of Object.entries(found)) console.log(`${String(v.length).padStart(5)}  ${MUST.includes(k) ? "must " : "weigh"}  ${k}${v.length ? `\n              ${v.slice(0, 4).join("\n              ")}` : ""}`);
if (jsonTo) fs.writeFileSync(jsonTo, JSON.stringify({ found, kinds, types, pages: ok.map(({ ld, out, ...x }) => ({ ...x, in: inbound.get(x.p), outN: out.length, out: out.slice(0, 60), ld: ld.map((d) => d["@type"]) })) }, null, 1));
if (args.includes("--check") && MUST.some((k) => found[k].length)) {
  console.error("[seo-audit] a rule that must hold does not");
  process.exit(1);
}
