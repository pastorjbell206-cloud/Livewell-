/**
 * The five hubs that stayed an empty shell because their components wait on
 * data. The prerender reads the same files the pages read
 * (scripts/lib/prerender-libraries.mjs).
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { installLibraries } from "../../../scripts/lib/prerender-libraries.mjs";

const ROOT = path.resolve(__dirname, "../../..");

const escapeHtml = (s: string) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const article = (parts: string[]) => `<article>\n${parts.filter(Boolean).join("\n")}\n</article>`;

function readJson(rel: string) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
}

function words(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function links(html: string) {
  return html.match(/<a href="\//g) || [];
}

const PATHS = [
  "/tools/theology-quiz",
  "/disruption/consistency",
  "/study/bible/doctrines",
  "/study/bible/guides",
  "/study/bible/story",
];

describe("prerender text for the five thin hubs", () => {
  const PAGE_BODIES: Record<string, (title?: string) => Promise<{ html: string }>> = {};
  installLibraries({
    PAGE_BODIES,
    HUB_LISTINGS: {},
    escapeHtml,
    mdToHtml: (s: string) => s,
    article,
    readJson,
    root: ROOT,
  });

  for (const route of PATHS) {
    it(`${route} has the page's own text, one heading, and no new bio claims`, async () => {
      expect(PAGE_BODIES[route], route).toBeTypeOf("function");
      const { html } = await PAGE_BODIES[route]();
      const n = words(html).length;
      const a = links(html).length;
      expect(n, `${route} words ${n}`).toBeGreaterThanOrEqual(175);
      expect((html.match(/<h1\b/g) || []).length).toBe(1);
      expect(html.toLowerCase()).not.toContain("former atheist");
      expect(html).not.toMatch(/Fenton|First Baptist/);
      expect(html).not.toMatch(/substack|type="email"/i);
      // The quiz and the consistency check are one sitting, not a list of
      // pages. Their own text has the links the page itself shows. The shell
      // footer, added for every route in prerender-heads.mjs, is what carries
      // a crawler past five internal links.
      if (route === "/disruption/consistency") {
        expect(html).toContain('href="/writing?section=faith-and-power"');
        expect(html).toContain('href="/tools/which-lens"');
        expect(html).toContain('href="/tools#hard-questions"');
      }
      if (route === "/tools/theology-quiz") {
        expect(html).toContain('href="/tools#check-yourself"');
        expect(html).toContain("How do you approach biblical interpretation?");
      }
      if (route.startsWith("/study/bible/")) expect(a, `${route} links ${a}`).toBeGreaterThanOrEqual(5);
    });
  }

  it("gives each nation essay one heading from its own JSON", async () => {
    for (const route of ["/nation/christian-nationalism", "/nation/christian-nation", "/nation/render"]) {
      expect(PAGE_BODIES[route], route).toBeTypeOf("function");
      const { html } = await PAGE_BODIES[route]();
      expect((html.match(/<h1\b/g) || []).length, route).toBe(1);
    }
  });

  it("lists every doctrine, guide and story act the indexes name", async () => {
    const doctrines = readJson("client/public/bible/doctrines.json").doctrines;
    const guides = readJson("client/public/bible/guides/index.json").groups.flatMap((g: { guides: { id: string }[] }) => g.guides);
    const acts = readJson("client/public/bible/story.json").acts;
    const doctrineHtml = (await PAGE_BODIES["/study/bible/doctrines"]()).html;
    const guideHtml = (await PAGE_BODIES["/study/bible/guides"]()).html;
    const storyHtml = (await PAGE_BODIES["/study/bible/story"]()).html;
    for (const d of doctrines) expect(doctrineHtml).toContain(`/study/bible/doctrines/${d.id}`);
    for (const g of guides) expect(guideHtml).toContain(`/study/bible/guides/${g.id}`);
    for (const act of acts) expect(storyHtml).toContain(`/study/bible/story/${act.id}`);
    expect(links(doctrineHtml).length).toBeGreaterThanOrEqual(doctrines.length);
    expect(links(guideHtml).length).toBeGreaterThanOrEqual(guides.length);
    expect(links(storyHtml).length).toBeGreaterThanOrEqual(acts.length);
  });
});
