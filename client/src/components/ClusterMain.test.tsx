/**
 * One main page per subject (data/topic-clusters.json, the audit of
 * 2026-12-02): each page on the subject leads to it, by the main page's own
 * title, and every address is a live page of the site.
 */
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import fs from "node:fs";
import path from "node:path";
import data from "@/data/topic-clusters.json";
import { ANSWERS } from "@/data/answers";
import ClusterMain from "./ClusterMain";

const ROOT = path.resolve(__dirname, "../../..");
const json = (rel: string) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const APP = fs.readFileSync(path.join(ROOT, "client/src/App.tsx"), "utf8");
const ROUTES = Array.from(APP.matchAll(/<Route\s+path="([^"]+)"/g), (m) => m[1]);
const REDIRECTS = new Set((json("vercel.json").redirects as { source: string }[]).map((r) => r.source));
const isRoute = (href: string) =>
  ROUTES.some((p) => new RegExp(`^${p.replace(/:[A-Za-z0-9_]+/g, "[^/]+").replace(/\*/g, ".*")}/?$`).test(href));

/** Each main page's own title, from the data its page renders. */
const OWN_TITLE: Record<string, () => string> = {
  "/help/anxiety": () => json("client/public/needs/anxiety.json").title,
  "/theology/doctrine/trinity": () => json("client/public/theology/trinity.json").title,
  "/nation/christian-nationalism": () => json("client/public/nation/christian-nationalism.json").title,
};
const ownTitle = (href: string): string | undefined => {
  const [, kind, slug] = href.split("/");
  if (kind === "answers") return ANSWERS.find((a) => a.slug === slug)?.question;
  if (kind === "writing") return json(`client/public/essays/${slug}.json`).title;
  return OWN_TITLE[href]?.();
};

describe("the subjects' main pages", () => {
  it("names each main page by its own title, and lists only live pages, each once", () => {
    const seen = new Set<string>();
    for (const c of data.clusters) {
      expect(ownTitle(c.main), c.main).toBe(c.title);
      for (const p of [c.main, ...c.pages]) {
        expect(isRoute(p), p).toBe(true);
        expect(REDIRECTS.has(p), p).toBe(false);
      }
      for (const p of c.pages) {
        expect(seen.has(p), p).toBe(false);
        seen.add(p);
        expect(p).not.toBe(c.main);
      }
    }
  });

  it("leads a page on the subject to the main page, and shows nothing on the main page itself", async () => {
    const at = (p: string) => {
      const { hook } = memoryLocation({ path: p });
      // As Layout has it: under the page's own content, inside main.
      return render(
        <Router hook={hook}>
          <main id="main">
            <h1>A page</h1>
            <ClusterMain />
          </main>
        </Router>,
      );
    };
    const one = at("/pathways/suffering-and-grief");
    expect((await screen.findByRole("link", { name: "If God is good, why is there so much suffering?" })).getAttribute("href")).toBe("/answers/if-god-is-good-why-suffering");
    expect(screen.getByText("The main page on suffering")).toBeTruthy();
    one.unmount();
    // Not while the page is still loading: drawn then, it was pushed down the screen.
    const { hook } = memoryLocation({ path: "/pathways/suffering-and-grief" });
    const waiting = render(
      <Router hook={hook}>
        <main id="main">
          <div data-lw-loading="" />
          <ClusterMain />
        </main>
      </Router>,
    );
    expect(waiting.container.querySelector("[data-cluster]")).toBeNull();
    waiting.unmount();
    const main = at("/answers/if-god-is-good-why-suffering");
    expect(main.container.textContent).toBe("A page");
  });
});
