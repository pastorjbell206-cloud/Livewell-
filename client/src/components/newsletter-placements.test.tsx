/**
 * The live pages that offer the letter render the Substack form, not the
 * old two-step handoff.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { Route, Switch } from "wouter";

import { renderWithProviders, offlineFetch } from "@/test/harness";
import { SUBSTACK_SIGNUP_ACTION } from "./SubstackSignupForm";
import Footer from "./Footer";
import { BookNextSteps } from "./BookNextSteps";
import Writing from "@/pages/Writing";
import SkepticTrack from "@/pages/SkepticTrack";
import RoadMap from "@/pages/RoadMap";
import StartHereQuiz from "@/pages/StartHereQuiz";
import GroupGuide from "@/pages/GroupGuide";

beforeEach(() => {
  window.sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn(offlineFetch()));
});
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.pushState({}, "", "/");
});

function expectSubstackForm(container: HTMLElement) {
  const form = container.querySelector("form.ss-form") as HTMLFormElement;
  expect(form).not.toBeNull();
  expect(form.method).toBe("post");
  expect(form.action).toBe(SUBSTACK_SIGNUP_ACTION);
  expect(container.textContent).toContain("Substack will email you a link to confirm.");
}

describe("signup placements", () => {
  it("the footer, /writing, the skeptic track, /roadmap, and a book close post to Substack", () => {
    for (const node of [<Footer key="f" />, <Writing key="w" />, <SkepticTrack key="s" />, <RoadMap key="r" />, <BookNextSteps key="b" slug="blind-spots" />]) {
      const view = renderWithProviders(node);
      expectSubstackForm(view.container);
      view.unmount();
    }
  });

  it("a group guide posts to Substack", () => {
    window.history.pushState({}, "", "/group-guide/how-christianity-became-an-empire");
    const view = renderWithProviders(
      <Switch>
        <Route path="/group-guide/:slug" component={GroupGuide} />
      </Switch>,
    );
    expectSubstackForm(view.container);
  });

  it("/start/quiz posts to Substack once the path is shown", () => {
    const view = renderWithProviders(<StartHereQuiz />);
    fireEvent.click(screen.getByRole("button", { name: "Marriage" }));
    fireEvent.click(screen.getByRole("button", { name: "Growing Deeper" }));
    fireEvent.click(screen.getByRole("button", { name: "Books" }));
    fireEvent.click(screen.getByRole("button", { name: "See My Path" }));
    expectSubstackForm(view.container);
  });

  it("the essay end and a book page still mount this form with their source", () => {
    const article = readFileSync(path.resolve("client/src/pages/ArticleDetail.tsx"), "utf8");
    const book = readFileSync(path.resolve("client/src/pages/BookDetail.tsx"), "utf8");
    expect(article).toContain("{...essayInvitation(post)}");
    expect(article).toContain("NewsletterSignup");
    expect(book).toContain("book-${book.slug");
    expect(book).toContain("NewsletterSignup");
  });
});

describe("substackSubscribeUrl", () => {
  it("is not imported by the one-step form", () => {
    // SegmentedSignup remains the two-step form on /diagnostic (D4b).
    const allowed = new Set([
      "client/src/components/LandingSignup.tsx",
      "client/src/components/ConfirmOnSubstack.tsx",
      "client/src/components/SegmentedSignup.tsx",
      "client/src/lib/site.ts",
    ]);
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) {
          if (name !== "node_modules" && name !== "dist") walk(full);
          continue;
        }
        if (!/\.(tsx?|mjs)$/.test(name) || /\.test\.tsx?$/.test(name)) continue;
        if (/import\s*\{[^}]*\bsubstackSubscribeUrl\b/.test(readFileSync(full, "utf8"))) {
          hits.push(full.slice(full.indexOf("client/src/")).replace(/\\/g, "/"));
        }
      }
    };
    walk(path.resolve("client/src"));
    expect(hits.filter((f) => !allowed.has(f))).toEqual([]);
  });
});
