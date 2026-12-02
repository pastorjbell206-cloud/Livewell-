#!/usr/bin/env node
/**
 * The world-class check: every route in the route table, held to the rules
 * of docs/work/elite/worldclass/standard.md that a machine can test.
 *
 * It builds nothing. Serve a build first, the way Vercel serves it:
 *
 *   pnpm run sitemap && pnpm build && pnpm run prerender
 *   node scripts/serve-like-vercel.mjs --port 4173 &
 *   pnpm run check:worldclass            (or: node scripts/check-worldclass.mjs)
 *
 * The routes are read from client/src/App.tsx the way
 * client/src/test/routes.smoke.test.tsx reads them: every `path="..."`.
 * Redirect stubs (a component made by `redirectTo(...)` or named *Redirect)
 * and the admin area are left out. A dynamic route (`:slug`) is opened at one
 * real example taken from the site's own data: the first address in the
 * built sitemap that fits it and is not itself a static route, else the
 * example in SAMPLES below (each is a real record in client/public or
 * client/src/lib). One more address, /this-page-does-not-exist, stands for the
 * 404 page.
 *
 * Each address is opened in Chromium at 390 by 844 (a phone), given ten
 * seconds, scrolled once to the foot and back so every lazy part mounts, and
 * then checked. The rules, by id (standard.md gives each its number):
 *
 *   tap-target       every link, button, field and control is at least 44 by
 *                    44 CSS pixels. A link inside a sentence is exempt (WCAG
 *                    2.5.8's inline exception), as is a box or radio whose own
 *                    label is 44 by 44, and a part marked data-tap-equivalent
 *                    (2.5.8's "equivalent" exception: it names the 44px
 *                    controls beside it that do the same).
 *   contrast-light   text against its real background is at least 4.5:1
 *                    (3:1 for large text: 24px, or 18.66px bold).
 *   contrast-dark    the same in dark mode (the device asking for dark, and
 *                    html.dark set).
 *   overflow         no sideways scroll at 390.
 *   find-help        a visible link to /help in the first screen.
 *   h1               a visible h1.
 *   next-step        the page's main area ends on a link or a button: the
 *                    last one sits within one and a half screens of its foot.
 *   loading          after ten seconds no "Loading…", "Opening…",
 *                    "Searching…" or "One moment." is still on the screen.
 *   console          no console error or uncaught exception from the site
 *                    itself (a picture or film from another host that does
 *                    not load is not counted; that host is not the site).
 *
 * Text a machine cannot judge (over a picture or a gradient) is skipped, not
 * passed: the standard's other rules are for people, and standard.md says
 * which.
 *
 * Today's failures are recorded in scripts/worldclass-baseline.json, route by
 * route and rule by rule, as counts. The check fails (exit 1) only on a NEW
 * failure: a count above the baseline by more than the tolerance between
 * machines (1 item or 5% of the route's baseline for that rule, the larger;
 * the same build counts a little differently in CI), or a rule failing on a route that had
 * no entry for it. A count that drops is reported; lock the gain in with
 * --update (which only lowers, like scripts/validate-design.mjs; raising
 * needs --update --allow-increase, on purpose). Exit 2 means the check could
 * not run (no server, no browser).
 *
 * Options:
 *   --base <url>          the served build (default http://localhost:4173)
 *   --only <a,b>          only routes whose pattern or address contains one of these
 *   --concurrency <n>     pages at once (default 4)
 *   --json <file>         write every result as JSON
 *   --baseline <file>     default scripts/worldclass-baseline.json
 *   --update              write today's counts into the baseline (lowering only)
 *   --allow-increase      with --update: let a count rise (a deliberate act)
 *   --list                print the routes and their example addresses, open nothing
 *
 * Needs the `playwright` package (a devDependency) and its Chromium:
 * `pnpm exec playwright install chromium` once on a new machine.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const flag = (name) => args.includes(`--${name}`);

const BASE = opt("base", "http://localhost:4173").replace(/\/$/, "");
const ONLY = (opt("only", "") || "").split(",").filter(Boolean);
const CONCURRENCY = Math.max(1, Number(opt("concurrency", "4")));
const BASELINE = path.resolve(ROOT, opt("baseline", "scripts/worldclass-baseline.json"));
const JSON_OUT = opt("json", "");
const WAIT_MS = 10_000;
const PHONE = { width: 390, height: 844 };

export const RULES = [
  "tap-target",
  "contrast-light",
  "contrast-dark",
  "overflow",
  "find-help",
  "h1",
  "next-step",
  "loading",
  "console",
];

/** One real example for each dynamic route the sitemap does not list. */
const SAMPLES = {
  "/preview/explore/:discipline": "/preview/explore/bible",
  "/reading-paths/:slug": "/reading-paths/skeptic",
  "/study/word/:strong": "/study/word/G26",
  "/academy/certificate/:kind/:slug": "/academy/certificate/track/new-to-this",
  "/group-guide/:slug": null, // filled from the first live essay on the shelf
  // A book the database holds; a served build has no database, so this is
  // the page's "not found" state, which is what such a build can show.
  "/books/:slug": "/books/a-book-only-the-database-holds",
};

// ---------------------------------------------------------------- routes

export function readRoutes(appSource) {
  const redirects = new Set([...appSource.matchAll(/const\s+(\w+)\s*=\s*redirectTo\(/g)].map((m) => m[1]));
  const out = [];
  const seen = new Set();
  for (const m of appSource.matchAll(/<Route\s+path="([^"]+)"(?:\s+component=\{(\w+)\})?/g)) {
    const [, route, component] = m;
    if (seen.has(route)) continue;
    seen.add(route);
    if (route === "/admin" || route.startsWith("/admin/")) continue;
    if (component && (redirects.has(component) || /Redirect$/.test(component))) continue;
    out.push(route);
  }
  return out;
}

const patternToRegExp = (route) => new RegExp(`^${route.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/:[A-Za-z]+/g, "[^/]+")}/?$`);

function sitemapPaths() {
  for (const f of ["dist/public/sitemap.xml", "client/public/sitemap.xml"]) {
    const p = path.join(ROOT, f);
    if (fs.existsSync(p)) {
      return [...fs.readFileSync(p, "utf8").matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
    }
  }
  return [];
}

function firstLiveEssay() {
  try {
    const shelf = JSON.parse(fs.readFileSync(path.join(ROOT, "client/src/lib/shelf.json"), "utf8"));
    const list = Array.isArray(shelf) ? shelf : shelf.essays ?? shelf.shelf ?? [];
    const live = list.find((e) => e && (e.status ?? "live") === "live" && e.slug);
    return live?.slug ?? null;
  } catch {
    return null;
  }
}

export function exampleFor(route, statics, locs) {
  if (!route.includes(":")) return route;
  if (route in SAMPLES) {
    if (route === "/group-guide/:slug") {
      const slug = firstLiveEssay();
      return slug ? `/group-guide/${slug}` : null;
    }
    return SAMPLES[route];
  }
  const re = patternToRegExp(route);
  return locs.find((l) => re.test(l) && !statics.has(l.replace(/\/$/, ""))) ?? null;
}

function routeList() {
  const app = fs.readFileSync(path.join(ROOT, "client/src/App.tsx"), "utf8");
  const routes = readRoutes(app);
  const statics = new Set(routes.filter((r) => !r.includes(":")));
  const locs = sitemapPaths();
  const list = [];
  const missing = [];
  for (const route of routes) {
    const url = exampleFor(route, statics, locs);
    if (url) list.push({ route, url });
    else missing.push(route);
  }
  list.push({ route: "(not found)", url: "/this-page-does-not-exist" });
  return { list, missing };
}

// ---------------------------------------------------------------- in-page checks

/* Runs in the page. Returns { taps: [...], contrast: [...] , ... }. Kept as
   one function so it can be stringified into the browser as it is. */
export function measure(opts) {
  const MIN = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const cache = new Map();
  const rgba = (css) => {
    if (cache.has(css)) return cache.get(css);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "rgba(0,0,0,0)";
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    const v = [d[0], d[1], d[2], d[3] / 255];
    cache.set(css, v);
    return v;
  };
  const over = (top, under) => {
    const a = top[3];
    return [top[0] * a + under[0] * (1 - a), top[1] * a + under[1] * (1 - a), top[2] * a + under[2] * (1 - a), 1];
  };
  const lum = ([r, g, b]) => {
    const f = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (el.closest("[aria-hidden=true], [inert]")) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") return false;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      if (Number(getComputedStyle(n).opacity) === 0) return false;
    }
    // visually hidden (the sr-only pattern) or parked off screen (a skip link)
    if (r.width <= 2 && r.height <= 2) return false;
    if (r.right < 0 || r.bottom < -window.scrollY || r.left > document.documentElement.scrollWidth) return false;
    return true;
  };
  const label = (el) =>
    (el.getAttribute("aria-label") || el.innerText || el.getAttribute("placeholder") || el.getAttribute("title") || el.tagName)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 48);

  /** The colour behind an element, or null when a picture or gradient is in the way. */
  const background = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null;
      if (n.tagName === "IMG" || n.tagName === "VIDEO" || n.tagName === "CANVAS" || n.tagName === "svg") return null;
      const c = rgba(cs.backgroundColor);
      if (c[3] > 0) {
        layers.push(c);
        if (c[3] >= 1) break;
      }
    }
    let bg = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return bg;
  };

  const result = {};

  if (opts.contrastOnly !== true) {
    // ---- tap targets
    const taps = [];
    const SEL =
      'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=checkbox], [role=radio], [role=switch], [role=menuitem]';
    for (const el of document.querySelectorAll(SEL)) {
      if (!shown(el)) continue;
      if (el.closest("[disabled], [aria-disabled=true]")) continue;
      // WCAG 2.5.8's "equivalent" exception: a part that names, in data-tap-equivalent, the
      // 44px controls on the same screen that do what its small targets do (the Bible shelf's
      // spines, reached with Previous and Next book).
      if (el.closest("[data-tap-equivalent]")) continue;
      const r = el.getBoundingClientRect();
      if (r.width >= MIN - 0.5 && r.height >= MIN - 0.5) continue;
      const cs = getComputedStyle(el);
      // a link inside a sentence: inline, with words of its own block around it
      if ((el.tagName === "A" || el.tagName === "BUTTON") && cs.display === "inline") {
        const block = el.parentElement;
        const own = (el.textContent || "").trim().length;
        const around = (block?.textContent || "").trim().length;
        if (around > own + 2) continue;
      }
      if ((el.type === "checkbox" || el.type === "radio") && el.closest("label")) {
        const lr = el.closest("label").getBoundingClientRect();
        if (lr.width >= MIN - 0.5 && lr.height >= MIN - 0.5) continue;
      }
      if (el.closest("label")) {
        const lr = el.closest("label").getBoundingClientRect();
        if (lr.width >= MIN - 0.5 && lr.height >= MIN - 0.5 && el.tagName !== "A" && el.tagName !== "BUTTON") continue;
      }
      taps.push(`${el.tagName.toLowerCase()} "${label(el)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    result.taps = taps;

    // ---- overflow
    result.overflow = document.documentElement.scrollWidth > window.innerWidth + 1 ? document.documentElement.scrollWidth : 0;

    // ---- h1
    result.h1 = [...document.querySelectorAll("h1")].filter(shown).length;

    // ---- Find Help in the first screen
    result.findHelp = [...document.querySelectorAll('a[href="/help"], a[href^="/help?"], a[href^="/help#"]')].some((a) => {
      if (!shown(a)) return false;
      const r = a.getBoundingClientRect();
      return r.top + window.scrollY < window.innerHeight && r.bottom + window.scrollY > 0;
    });

    // ---- the page ends on a next step
    const main = document.querySelector("main") || document.querySelector("#main") || document.body;
    const actions = [...main.querySelectorAll("a[href], button, summary, input:not([type=hidden]), select, textarea")].filter(shown);
    if (actions.length === 0) result.nextStep = false;
    else {
      const last = actions[actions.length - 1].getBoundingClientRect().bottom + window.scrollY;
      const foot = main.getBoundingClientRect().bottom + window.scrollY;
      result.nextStep = foot - last <= window.innerHeight * 1.5;
    }

    // ---- loading text still on screen
    const text = document.body.innerText || "";
    const m = text.match(/(Loading|Opening|Searching|Fetching)[^\n.]{0,48}(…|\.\.\.)|One moment\./);
    result.loading = m ? m[0].slice(0, 60) : "";
  }

  // ---- contrast
  const bad = [];
  const seenKey = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent || !t.textContent.trim()) continue;
    const el = t.parentElement;
    if (!el || seenKey.has(el)) continue;
    seenKey.add(el);
    if (["SCRIPT", "STYLE", "NOSCRIPT", "OPTION", "TEXTAREA"].includes(el.tagName)) continue;
    if (!shown(el)) continue;
    if (el.closest("[disabled], [aria-disabled=true], :disabled")) continue;
    const cs = getComputedStyle(el);
    if (cs.textShadow && cs.textShadow !== "none") continue;
    const bg = background(el);
    if (!bg) continue;
    let fg = rgba(cs.color);
    if (fg[3] === 0) continue;
    let alpha = 1;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) alpha *= Number(getComputedStyle(n).opacity);
    fg = over([fg[0], fg[1], fg[2], fg[3] * alpha], bg);
    const size = parseFloat(cs.fontSize);
    const bold = Number(cs.fontWeight) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    const need = large ? 3 : 4.5;
    const got = ratio(fg, bg);
    if (got + 0.005 < need) {
      bad.push(`"${t.textContent.replace(/\s+/g, " ").trim().slice(0, 40)}" ${got.toFixed(2)}:1 (needs ${need})`);
    }
  }
  result.contrast = bad;
  return result;
}

// ---------------------------------------------------------------- running

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function checkOne(browser, { route, url }) {
  const context = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: "light" });
  const page = await context.newPage();
  const origin = new URL(BASE).origin;
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const at = msg.location()?.url || "";
    if (/^Failed to load resource/.test(msg.text()) && at && !at.startsWith(origin)) return;
    if (/net::ERR_/.test(msg.text()) && at && !at.startsWith(origin)) return;
    // Vercel's own analytics scripts and the API answer only on Vercel; the
    // local server (scripts/serve-like-vercel.mjs) has neither.
    if (/^Failed to load resource/.test(msg.text()) && /\/(_vercel|api)\//.test(at)) return;
    errors.push(msg.text().replace(/\s+/g, " ").slice(0, 160));
  });
  page.on("pageerror", (e) => errors.push(`uncaught: ${String(e.message || e).slice(0, 160)}`));
  const failures = {};
  const add = (rule, count, examples = []) => {
    if (count > 0) failures[rule] = { count, examples: examples.slice(0, 5) };
  };
  const started = Date.now();
  try {
    await page.goto(BASE + url, { waitUntil: "load", timeout: 30_000 });
  } catch (e) {
    add("console", 1, [`page did not load: ${String(e.message).split("\n")[0]}`]);
  }
  try {
    await sleep(2000);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)).catch(() => {});
    await sleep(600);
    await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
    const left = WAIT_MS - (Date.now() - started);
    if (left > 0) await sleep(left);
    const r = await page.evaluate(measure, {});
    add("tap-target", r.taps.length, r.taps);
    add("contrast-light", r.contrast.length, r.contrast);
    if (r.overflow) add("overflow", 1, [`page is ${r.overflow}px wide at ${PHONE.width}`]);
    if (!r.findHelp) add("find-help", 1, ["no visible link to /help in the first screen"]);
    if (!r.h1) add("h1", 1, ["no visible h1"]);
    if (!r.nextStep) add("next-step", 1, ["the main area does not end on a link or button"]);
    if (r.loading) add("loading", 1, [`after 10s: "${r.loading}"`]);
    // Dark, in a fresh page: the device asks for dark (the site follows
    // prefers-color-scheme) and html.dark is set as well, as the footer's
    // switch would. A fresh page, because switching a page that has already
    // been measured once changed what it drew (seen on /tools/wisdom-finder).
    const dark = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: "dark" });
    const dpage = await dark.newPage();
    await dpage.goto(BASE + url, { waitUntil: "load", timeout: 30_000 }).catch(() => {});
    await sleep(2500);
    await dpage.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)).catch(() => {});
    await sleep(600);
    await dpage.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
    await dpage.evaluate(() => document.documentElement.classList.add("dark")).catch(() => {});
    await sleep(500);
    const d = await dpage.evaluate(measure, { contrastOnly: true });
    add("contrast-dark", d.contrast.length, d.contrast);
    await dark.close();
  } catch (e) {
    add("console", 1, [`check could not run: ${String(e.message).split("\n")[0]}`]);
  }
  if (errors.length) add("console", errors.length + (failures.console?.count ?? 0), [...(failures.console?.examples ?? []), ...errors]);
  await context.close();
  return { route, url, failures };
}

async function main() {
  const { list, missing } = routeList();
  const routes = ONLY.length ? list.filter((r) => ONLY.some((o) => r.route.includes(o) || r.url.includes(o))) : list;

  if (flag("list")) {
    for (const r of routes) console.log(`${r.route.padEnd(44)} ${r.url}`);
    if (missing.length) console.log(`\nNo example found (not checked): ${missing.join(", ")}`);
    return 0;
  }

  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error("check-worldclass: the playwright package is not installed (pnpm install).");
    return 2;
  }
  try {
    const res = await fetch(BASE + "/");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  } catch (e) {
    console.error(`check-worldclass: no served build at ${BASE} (${e.message}). Start scripts/serve-like-vercel.mjs first.`);
    return 2;
  }
  let browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    console.error(`check-worldclass: Chromium would not start (${String(e.message).split("\n")[0]}). Run: pnpm exec playwright install chromium`);
    return 2;
  }

  console.log(`Checking ${routes.length} routes at ${PHONE.width}x${PHONE.height} against ${BASE} ...`);
  const results = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, routes.length) }, async () => {
      while (next < routes.length) {
        const item = routes[next++];
        const r = await checkOne(browser, item);
        results.push(r);
        if (process.stdout.isTTY) process.stdout.write(`\r  ${results.length}/${routes.length}`);
      }
    })
  );
  if (process.stdout.isTTY) process.stdout.write("\n");
  await browser.close();
  results.sort((a, b) => a.route.localeCompare(b.route));

  // ---- compare with the baseline
  const tolerance = (allowed) => (allowed > 0 ? Math.max(1, Math.ceil(allowed * 0.05)) : 0);
  const base = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, "utf8")) : { failures: {} };
  const known = base.failures ?? {};
  const fresh = [];
  const better = [];
  const drift = [];
  const byRule = Object.fromEntries(RULES.map((r) => [r, { routes: 0, items: 0 }]));
  for (const r of results) {
    for (const [rule, f] of Object.entries(r.failures)) {
      byRule[rule].routes += 1;
      byRule[rule].items += f.count;
      const allowed = known[r.route]?.[rule] ?? 0;
      // The same build counts a few items more or fewer on another machine (CI found /tracks 45 where the
      // run that wrote the baseline found 44: a font or a timing). So a route that already fails a rule may
      // rise by TOLERANCE (1 item, or 5% of its baseline, the larger) before it is new; that is reported,
      // never hidden. A rule failing on a route with no entry for it is always new.
      if (f.count > allowed + tolerance(allowed)) fresh.push({ ...r, rule, f, allowed });
      else if (f.count > allowed) drift.push(`${r.route} ${rule}: ${allowed} -> ${f.count}`);
    }
    for (const [rule, allowed] of Object.entries(known[r.route] ?? {})) {
      const now = r.failures[rule]?.count ?? 0;
      if (now < allowed) better.push(`${r.route} ${rule}: ${allowed} -> ${now}`);
    }
  }

  console.log("\nBy rule (routes failing / items):");
  for (const rule of RULES) console.log(`  ${rule.padEnd(16)} ${String(byRule[rule].routes).padStart(4)} routes  ${String(byRule[rule].items).padStart(6)} items`);
  const worst = results
    .map((r) => ({ r, n: Object.values(r.failures).reduce((s, f) => s + f.count, 0) }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - a.n)
    .slice(0, 10);
  if (worst.length) {
    console.log("\nMost items failing:");
    for (const { r, n } of worst) console.log(`  ${String(n).padStart(5)}  ${r.route} (${r.url}): ${Object.entries(r.failures).map(([k, f]) => `${k} ${f.count}`).join(", ")}`);
  }
  if (missing.length) console.log(`\nNo example found, not checked: ${missing.join(", ")}`);

  if (JSON_OUT) fs.writeFileSync(path.resolve(JSON_OUT), JSON.stringify({ base: BASE, viewport: PHONE, results }, null, 1) + "\n");

  if (flag("update")) {
    // Lowering only, unless --allow-increase (or there is no baseline yet).
    const allowRise = flag("allow-increase") || Object.keys(known).length === 0;
    const next = ONLY.length ? { ...known } : {};
    for (const r of results) {
      const counts = {};
      for (const [rule, f] of Object.entries(r.failures)) {
        const old = known[r.route]?.[rule];
        if (allowRise) counts[rule] = f.count;
        else if (old !== undefined) counts[rule] = Math.min(old, f.count);
      }
      if (Object.keys(counts).length) next[r.route] = counts;
      else delete next[r.route];
    }
    const out = {
      _readme:
        "Today's failures of scripts/check-worldclass.mjs, route by route and rule by rule, as counts (docs/work/elite/worldclass/standard.md). A ratchet: the check fails only when a count rises or a route fails a rule it had no entry for. Lower it with `node scripts/check-worldclass.mjs --update` after fixing; never raise it by hand.",
      viewport: `${PHONE.width}x${PHONE.height}`,
      failures: Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b))),
    };
    fs.writeFileSync(BASELINE, JSON.stringify(out, null, 2) + "\n");
    console.log(`\nWrote ${path.relative(ROOT, BASELINE)} (${Object.keys(out.failures).length} routes with failures).`);
    return 0;
  }

  if (drift.length) {
    console.log(`\nA little above the baseline, within the tolerance between machines (not a failure):`);
    for (const d of drift) console.log(`  ${d}`);
  }
  if (better.length) {
    console.log(`\nBetter than the baseline (lock it in with --update):`);
    for (const b of better) console.log(`  ${b}`);
  }
  if (fresh.length) {
    console.log(`\nNEW failures (${fresh.length}):`);
    for (const x of fresh) {
      console.log(`  ${x.route} (${x.url})  ${x.rule}: ${x.f.count} (baseline ${x.allowed})`);
      for (const e of x.f.examples) console.log(`      ${e}`);
    }
    return 1;
  }
  console.log(`\nNo new failures across ${results.length} routes.`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (e) => {
      console.error(e);
      process.exit(2);
    }
  );
}
