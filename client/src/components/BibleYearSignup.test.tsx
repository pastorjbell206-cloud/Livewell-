/**
 * The Bible in a Year box (spec G4) on /study/bible/guides/whole-story-2027.
 * Copy is the section 4.4 lines. Submit is stubbed so no address is sent.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { track as vercelTrack } from "@vercel/analytics";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import superjson from "superjson";

import { renderWithProviders } from "@/test/harness";
import Layout from "@/components/Layout";
import DownloadGiftHost from "@/components/DownloadGiftHost";
import { forgetAsked } from "@/lib/downloadGift";
import plans from "@/data/bible-reading-plans.json";
import { SUBSTACK_SIGNUP_ACTION } from "./SubstackSignupForm";
import {
  BibleYearSignup,
  BIBLE_YEAR_PLAN_PDF,
  BIBLE_YEAR_PLAN_TITLE,
  BIBLE_YEAR_SIGNUP_SOURCE,
} from "./BibleYearSignup";

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

const mockedTrack = vi.mocked(vercelTrack);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = fs.readFileSync(path.join(HERE, "BibleYearSignup.tsx"), "utf8");

const HEADING = "Print the plan. Read it your own way.";
const LINE = "The plan is free to print and needs no email. Essays come separately, by email, if you want them.";
const CONFIRM = "Substack will email you a link to confirm.";

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

function box() {
  return screen.getByRole("region", { name: HEADING });
}

describe("BibleYearSignup", () => {
  it("uses the section 4.4 lines, the plan's own title, and the letter PDF", () => {
    renderWithProviders(<BibleYearSignup />);
    const region = box();
    expect(region.querySelector("h2")).toHaveTextContent(HEADING);
    expect(region).toHaveTextContent(LINE);
    expect(region).toHaveTextContent(CONFIRM);
    const link = screen.getByRole("link", { name: `${BIBLE_YEAR_PLAN_TITLE} PDF` });
    expect(BIBLE_YEAR_PLAN_TITLE).toBe(plans.plans.find((p) => p.id === "bible-in-a-year")!.title);
    expect(link).toHaveAttribute("href", BIBLE_YEAR_PLAN_PDF);
    expect(link).toHaveAttribute("href", "/downloads/reading-plans/bible-in-a-year-letter.pdf");
    expect(link).toHaveAttribute("data-gift-skip", "");
    expect(region.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const form = region.querySelector("form.ss-form") as HTMLFormElement;
    expect(link.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("refuses urgency, an em dash, an exclamation, and a church name", () => {
    renderWithProviders(<BibleYearSignup />);
    const copy = box().textContent ?? "";
    expect(copy).not.toMatch(/—|!/);
    expect(copy).not.toMatch(/\blimited\b/i);
    expect(copy).not.toMatch(/\bjoin\b/i);
    expect(copy).not.toMatch(/\bnow\b/i);
    expect(copy).not.toMatch(/\d+\s*subscribers/i);
    expect(copy).not.toMatch(/former atheist/i);
    expect(copy).not.toMatch(/baptist|fenton|church/i);
  });

  it("posts to Substack and fires newsletter_signup_started with this placement only", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    renderWithProviders(<BibleYearSignup />);
    const form = box().querySelector("form.ss-form") as HTMLFormElement;
    expect(form.method).toBe("post");
    expect(form.action).toBe(SUBSTACK_SIGNUP_ACTION);
    expect(form.action).toBe("https://jamesbell333289.substack.com/api/v1/free?nojs=true");
    expect(screen.getByRole("textbox", { name: "Email address" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Subscribe" })).toHaveAttribute("type", "submit");
    const email = form.querySelector('input[name="email"]') as HTMLInputElement;
    email.value = "reader@example.com";
    form.addEventListener("submit", (e) => e.preventDefault());
    fireEvent.submit(form);
    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith("newsletter_signup_started", { source: BIBLE_YEAR_SIGNUP_SOURCE, from: "direct" });
    expect(mockedTrack.mock.calls[0]?.[1]).toEqual({ source: "bible-year.bible", from: "direct" });
    const payload = JSON.stringify(mockedTrack.mock.calls);
    expect(payload).not.toContain("@");
    expect(payload).not.toContain("reader@example.com");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sits in normal flow: no overlay, no timer, no leave trigger", () => {
    renderWithProviders(<BibleYearSignup />);
    const region = box();
    expect(region.className).toContain("no-print");
    expect(region.className).not.toMatch(/fixed|sticky/);
    expect(SOURCE).not.toMatch(/scroll|setTimeout|mouseleave/);
    expect(SOURCE).not.toMatch(/position:\s*["']?(fixed|sticky)/);
  });

  it("can sit one level under a deeper heading", () => {
    renderWithProviders(<BibleYearSignup headingLevel={3} />);
    expect(screen.getByRole("heading", { level: 3, name: HEADING })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: HEADING })).toBeNull();
  });
});

describe("the plan file does not raise the gift sheet over the box", () => {
  beforeEach(() => {
    forgetAsked();
    window.localStorage.clear();
  });

  it("a click is not stopped and no dialog opens", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input), "http://localhost");
        if (url.pathname !== "/api/trpc/giving.status") {
          return new Response(JSON.stringify({ error: "offline test stub" }), { status: 503 });
        }
        const body = [{ result: { data: superjson.serialize({ open: true }) } }];
        return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
      }),
    );
    renderWithProviders(
      <>
        <BibleYearSignup />
        <DownloadGiftHost switchOn />
      </>,
    );
    await waitFor(() => expect(document.querySelector("[data-gift-listening]")).not.toBeNull());
    let stopped = false;
    const watch = (e: Event) => {
      stopped = e.defaultPrevented;
      e.preventDefault();
    };
    window.addEventListener("click", watch);
    await userEvent.click(screen.getByRole("link", { name: `${BIBLE_YEAR_PLAN_TITLE} PDF` }));
    window.removeEventListener("click", watch);
    expect(stopped).toBe(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("footer signup stays on pages that do not carry this box", () => {
  it("Layout still renders the footer email field unless asked not to", () => {
    const { unmount } = renderWithProviders(
      <Layout>
        <p>A page</p>
      </Layout>,
    );
    expect(screen.getByText("Essays by email (Substack)")).toBeInTheDocument();
    expect(screen.getAllByRole("textbox", { name: "Email address" })).toHaveLength(1);
    unmount();
    renderWithProviders(
      <Layout hideFooterSignup>
        <p>A page</p>
      </Layout>,
    );
    expect(screen.queryByText("Essays by email (Substack)")).toBeNull();
    expect(screen.queryByRole("textbox", { name: "Email address" })).toBeNull();
  });
});
