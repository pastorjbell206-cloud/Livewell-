#!/usr/bin/env node
/**
 * Unknown slugs are 404 for a browser and for Googlebot. Real pages stay 200.
 *
 *   pnpm run build && pnpm run prerender && node scripts/verify-slug-404.mjs
 *
 * Uses the built dist and scripts/serve-like-vercel.mjs. No address is sent
 * anywhere. The preview on Vercel is behind SSO; this is the same router.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "./serve-like-vercel.mjs";
import { loadKnownPaths } from "./lib/slug-guard.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist/public");

if (!fs.existsSync(path.join(DIST, "404.html"))) {
  console.error("[slug-404] no dist/public/404.html. Run: pnpm run build && pnpm run prerender");
  process.exit(1);
}

const AGENTS = [
  ["browser", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"],
  ["googlebot", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"],
];
const HOME_TITLE = "Know What You Believe";
const NOT_FOUND_TITLE = "Page not found | LiveWell";

/** One unknown slug and one real page for every dynamic family. */
const ROWS = [
  ["/writing/no-such-essay", 404],
  ["/writing/every-generation-was-sure-it-was", 200],
  ["/books/no-such-book", 404],
  ["/books/blind-spots", 200],
  ["/books/reviews", 200],
  ["/books/reviews/no-such-review", 404],
  ["/books/reviews/the-case-for-christian-nationalism", 200],
  ["/topics/christianity-in-a-secular-age", 404],
  ["/topics/living-after-christendom", 200],
  ["/answers/no-such-answer", 404],
  ["/answers/did-the-resurrection-actually-happen", 200],
  ["/wisdom/no-such-topic", 404],
  ["/how-tos/no-such-guide", 404],
  ["/studyguides/no-such-guide", 404],
  ["/help/no-such-page", 404],
  ["/plans/no-such-plan", 404],
  ["/pathways/no-such-path", 404],
  ["/life/no-such-domain", 404],
  ["/family/devotions/no-such-devotion", 404],
  ["/theology/doctrine/no-such-doctrine", 404],
  ["/theology/history/no-such-essay", 404],
  ["/tracks/no-such-track", 404],
  ["/questions/no-such-area", 404],
  ["/study/bible/not-a-book", 404],
  ["/study/bible/john/999", 404],
  ["/study/bible/john/3", 200],
  ["/study/bible/doctrines/no-such", 404],
  ["/study/bible/guides/no-such", 404],
  ["/study/bible/story/no-such", 404],
  ["/study/explorer/no-such-stop", 404],
  ["/study/films/watch/no-such-film", 404],
  ["/study/word/NO-SUCH-WORD", 404],
  ["/group-guide/no-such-guide", 404],
  ["/reading-paths/no-such-path", 404],
  ["/resources/context/no-such-guide", 404],
  ["/resources/context/world/no-such-world", 404],
  ["/resources/creeds/no-such-creed", 404],
  ["/nation/no-such-essay", 404],
  ["/compare/no-such-comparison", 404],
  ["/preview/explore/no-such-discipline", 404],
  ["/academy/no-such-program", 404],
  ["/this-does-not-exist", 404],
  ["/", 200],
  ["/subscribe", 200],
  ["/about", 200],
  ["/authors/no-such-author", 308],
  ["/justice/topic/no-such", 308],
  ["/disruption/topic/no-such", 308],
];

const known = loadKnownPaths();
const PREFIXES = [
  "/writing/", "/books/", "/topics/", "/answers/", "/wisdom/", "/how-tos/", "/studyguides/",
  "/help/", "/plans/", "/pathways/", "/life/", "/family/devotions/", "/theology/doctrine/",
  "/theology/history/", "/tracks/", "/questions/", "/study/bible/", "/study/explorer/",
  "/study/films/watch/", "/study/word/", "/group-guide/", "/reading-paths/",
  "/resources/context/world/", "/resources/context/", "/resources/creeds/", "/nation/",
  "/compare/", "/preview/explore/", "/academy/",
];
for (const prefix of PREFIXES) {
  const real = [...known].find((p) => p.startsWith(prefix) && p !== prefix.slice(0, -1));
  if (real && !ROWS.some(([href]) => href === real)) ROWS.push([real, 200]);
}

const server = createServer();
const port = await new Promise((resolve) => {
  server.listen(0, "127.0.0.1", () => resolve(server.address().port));
});
const base = `http://127.0.0.1:${port}`;
const failures = [];
try {
  for (const [who, agent] of AGENTS) {
    for (const [href, want] of ROWS) {
      const res = await fetch(base + href, { headers: { "user-agent": agent }, redirect: "manual" });
      const body = res.status === 404 || want === 404 ? await res.text() : "";
      const title = (body.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
      const sentence = want !== 404 || (body.includes("There is no page here.") && title === NOT_FOUND_TITLE && !title.includes(HOME_TITLE));
      if (res.status !== want || !sentence) failures.push(`${who} ${href} -> ${res.status} title=${JSON.stringify(title)}, want ${want}`);
      else console.log(`[slug-404] ${who} ${res.status} ${href}`);
    }
  }
} finally {
  await new Promise((resolve) => server.close(resolve));
}
if (failures.length) {
  for (const f of failures) console.error(`[slug-404] ${f}`);
  process.exit(1);
}
console.log("[slug-404] ok");
