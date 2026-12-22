/**
 * How-To pages: the browser title after the app runs must match the
 * prerendered title (the article's own title, then " | LiveWell" when that
 * fits). The page once appended " | How-To Guides", so the two heads disagreed.
 */
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/react";

import { searchTitle } from "@/components/SEOMeta";
import { renderWithProviders } from "@/test/harness";
import HowToArticle from "./HowToArticle";

const PUBLIC = path.resolve(__dirname, "../../public");
const INDEX = JSON.parse(fs.readFileSync(path.join(PUBLIC, "howtos/index.json"), "utf8")) as {
  articles: { slug: string; title: string }[];
};

const diskFetch = (async (input: RequestInfo | URL) => {
  const url = new URL(String(input instanceof Request ? input.url : input), "http://localhost");
  const file = path.join(PUBLIC, decodeURIComponent(url.pathname));
  if (file.startsWith(PUBLIC) && fs.existsSync(file) && fs.statSync(file).isFile()) {
    return new Response(fs.readFileSync(file, "utf8"), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  return new Response("{}", { status: 404, headers: { "Content-Type": "application/json" } });
}) as typeof fetch;

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("How-To titles", () => {
  it("keeps HowToArticle on the article title alone, as the prerender does", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "HowToArticle.tsx"), "utf8");
    expect(src).toContain("title={article.title}");
    expect(src).not.toContain("How-To Guides");
  });

  it("sets document.title to the prerendered title on every How-To page", { timeout: 120000 }, async () => {
    vi.stubGlobal("fetch", diskFetch);
    expect(INDEX.articles.length).toBeGreaterThan(100);
    for (const article of INDEX.articles) {
      window.history.replaceState({}, "", `/how-tos/${article.slug}`);
      const { unmount } = renderWithProviders(<HowToArticle />);
      const prerendered = searchTitle(article.title);
      await waitFor(() => expect(document.title).toBe(prerendered), { timeout: 4000 });
      unmount();
    }
  });
});
