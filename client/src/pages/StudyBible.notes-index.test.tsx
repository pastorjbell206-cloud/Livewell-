/**
 * A Bible chapter must paint its text without waiting on notes-index.json,
 * and then offer a quiet Continue Your Study trail under the chapter.
 */
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";

import { renderWithProviders } from "@/test/harness";
import StudyBible from "./StudyBible";
import "@/pages/study-bible/VerseMarks";
import "@/pages/study-bible/CrossRefs";
import "@/components/GoDeeper";
import "@/pages/study-bible/PlainPassages";
import "@/pages/study-bible/ContinueStudy";

const PUBLIC = path.resolve(__dirname, "../../public");

function diskFetch(holdIndex: { current: boolean }) {
  return (async (input: RequestInfo | URL) => {
    const url = new URL(String(input instanceof Request ? input.url : input), "http://localhost");
    if (url.pathname === "/bible/notes-index.json" && holdIndex.current) {
      await new Promise(() => {});
    }
    const file = path.join(PUBLIC, decodeURIComponent(url.pathname));
    if (file.startsWith(PUBLIC) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      return new Response(fs.readFileSync(file, "utf8"), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response("{}", { status: 404, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("Bible chapter first paint", () => {
  it("shows John 3 even while notes-index.json is still held", { timeout: 15000 }, async () => {
    const holdIndex = { current: true };
    vi.stubGlobal("fetch", diskFetch(holdIndex));
    window.history.replaceState({}, "", "/study/bible/john/3");
    renderWithProviders(<StudyBible />);
    await waitFor(() => expect(document.getElementById("v16")).not.toBeNull(), { timeout: 5000 });
    holdIndex.current = false;
  });

  it("adds Continue Your Study under the chapter, with study guides and subscribe", { timeout: 15000 }, async () => {
    vi.stubGlobal("fetch", diskFetch({ current: false }));
    window.history.replaceState({}, "", "/study/bible/john/3");
    renderWithProviders(<StudyBible />);
    expect(await screen.findByRole("heading", { name: "Continue Your Study" })).toBeTruthy();
    expect(document.querySelector('a[href="/subscribe"]')).not.toBeNull();
    expect(document.querySelector('a[href^="/studyguides"]')).not.toBeNull();
  });
});
