/**
 * The reader follows the address's #v16 as it changes, not only on arrival:
 * the header's search (U15) can open a verse of the chapter already on screen,
 * and that changes nothing but the hash.
 */
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, screen, waitFor } from "@testing-library/react";

import { renderWithProviders } from "@/test/harness";
import StudyBible from "./StudyBible";
// The chapter page's lazy parts, compiled here rather than inside the test's
// 5 s, where on a busy machine their first load alone took seconds.
import "@/pages/study-bible/VerseMarks";
import "@/pages/study-bible/CrossRefs";
import "@/components/GoDeeper";
import "@/pages/study-bible/PlainPassages";

const PUBLIC = path.resolve(__dirname, "../../public");

/** Serves the committed Study Bible files from disk; anything else is offline. */
const diskFetch = (async (input: RequestInfo | URL) => {
  const url = new URL(String(input instanceof Request ? input.url : input), "http://localhost");
  const file = path.join(PUBLIC, decodeURIComponent(url.pathname));
  if (url.pathname.startsWith("/bible/") && file.startsWith(PUBLIC) && fs.existsSync(file)) {
    return new Response(fs.readFileSync(file, "utf8"), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  return new Response("{}", { status: 404, headers: { "Content-Type": "application/json" } });
}) as typeof fetch;

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("the Study Bible reader", () => {
  // Renders a whole chapter with its notes and cross references: heavy by
  // design, so 15 s rather than 5; a busy machine stretched it past 4.
  it("opens a verse of the chapter on screen when only the hash changes", { timeout: 15000 }, async () => {
    vi.stubGlobal("fetch", diskFetch);
    window.history.replaceState({}, "", "/study/bible/john/3");
    renderWithProviders(<StudyBible />);
    await waitFor(() => expect(document.getElementById("v16")).not.toBeNull(), { timeout: 5000 });
    expect(screen.queryByRole("button", { name: "Close the study panel" })).toBeNull();

    act(() => window.history.pushState(null, "", "/study/bible/john/3#v16"));
    // Waited for by its label, then found by role once: a role query polled
    // over a whole chapter weighs every button on it each time.
    await waitFor(() => expect(document.querySelector('[aria-label="Close the study panel"]')).not.toBeNull());
    expect(screen.getByRole("button", { name: "Close the study panel" })).toBeInTheDocument();
    expect(screen.getAllByText("John 3:16").length).toBeGreaterThan(0);
  });

  // On a phone the other translations, the language switch, the find box and
  // the summary sit behind one row (index.css hides .sb-opt until it is
  // open, below 1000px). Every part stays on the page, and the row is a real
  // button that says whether it is open.
  it("keeps the reading options and the summary behind one row that opens in place, and removes none of them", { timeout: 15000 }, async () => {
    vi.stubGlobal("fetch", diskFetch);
    window.history.replaceState({}, "", "/study/bible/john/3");
    renderWithProviders(<StudyBible />);
    await waitFor(() => expect(document.getElementById("v16")).not.toBeNull(), { timeout: 5000 });
    await waitFor(() => expect(document.querySelector("#sb-opt-about h2")).not.toBeNull(), { timeout: 5000 });
    const row = document.querySelector<HTMLButtonElement>(".sb-optrow")!;
    expect(row.textContent).toBe("Summary and reading options");
    expect(row.getAttribute("aria-expanded")).toBe("false");
    const parts = row.getAttribute("aria-controls")!.split(" ").map((id) => document.getElementById(id)!);
    expect(parts).toHaveLength(3);
    for (const el of parts) {
      expect(el.classList.contains("sb-opt")).toBe(true);
      expect(el.hasAttribute("data-open")).toBe(false);
    }
    // Nothing is taken off the page: the translations, the switch, the find box, the summary and its jumps.
    const [also, text, about] = parts;
    expect(also.querySelectorAll("a")).toHaveLength(5);
    expect(Array.from(text.querySelectorAll("button[aria-pressed]")).map((b) => b.textContent)).toEqual(["English", "Greek"]);
    expect(text.querySelector("input")).not.toBeNull();
    expect(about.querySelector("h2")!.textContent).toBe("Nicodemus, New Birth, and God's Love for the World");
    expect(Array.from(about.querySelectorAll("a")).map((a) => a.getAttribute("href"))).toEqual(expect.arrayContaining(["#questions", "#notes"]));
    // What stays outside the row: where you are, the chapters either side, Read and Study.
    for (const el of parts) {
      expect(el.querySelector(".sb-switch")).toBeNull();
      expect(el.querySelector('[aria-label="Next chapter"]')).toBeNull();
    }
    act(() => row.click());
    expect(row.getAttribute("aria-expanded")).toBe("true");
    for (const el of parts) expect(el.hasAttribute("data-open")).toBe(true);
    act(() => row.click());
    expect(row.getAttribute("aria-expanded")).toBe("false");
    // Read has nothing to fold, so it has no row.
    act(() => document.querySelector<HTMLButtonElement>(".sb-switch button")!.click());
    expect(document.querySelector(".sb-optrow")).toBeNull();
    // The rule that does the folding is a phone's alone.
    const css = fs.readFileSync(path.resolve(__dirname, "../index.css"), "utf8");
    expect(css).toContain(".sb-optrow{display:none}\n@media (max-width:999px){");
    expect(css).toContain(".sb-opt:not([data-open]){display:none !important}");
  });
});
