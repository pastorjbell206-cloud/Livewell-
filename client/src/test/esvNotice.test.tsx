/**
 * A page that quotes the ESV carries Crossway's notice (2026-12-25). Essays
 * already did; the study guides, the Honest Answers, the history essays and
 * the doctrine pages quoted it without. A guide marked BSB carries the
 * Berean line instead, never both.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ESV_NOTICE, quotesScripture } from "@/lib/esv";
import { ANSWERS } from "@/data/answers";
import { ThemeProvider } from "@/contexts/ThemeContext";
import EsvNotice from "@/components/EsvNotice";

const DIR = path.resolve(__dirname, "../../public/studyguides");
const guides = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith(".json") && f !== "index.json")
  .map((f) => ({ f, raw: fs.readFileSync(path.join(DIR, f), "utf8") }))
  .filter(({ raw }) => raw.includes('"sessions"'));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Crossway's notice", () => {
  it("is Crossway's own wording, whole", () => {
    render(<EsvNotice />);
    expect(screen.getByText(ESV_NOTICE)).toBeTruthy();
  });

  it("is owed by every study guide that is not marked BSB", () => {
    const esv = guides.filter(({ raw }) => (JSON.parse(raw) as { translation?: string }).translation !== "BSB");
    expect(esv.length).toBeGreaterThan(50);
    expect(esv.filter(({ raw }) => !quotesScripture(JSON.stringify(JSON.parse(raw)))).map(({ f }) => f)).toEqual([]);
  });

  it("stands on an Honest Answer that quotes Scripture", async () => {
    const quoting = ANSWERS.find((a) => quotesScripture(JSON.stringify(a)))!;
    const { default: AnswerPage } = await import("@/pages/AnswerPage");
    const { hook } = memoryLocation({ path: `/answers/${quoting.slug}` });
    render(
      <Router hook={hook}>
        <ThemeProvider>
          <AnswerPage />
        </ThemeProvider>
      </Router>
    );
    expect(screen.getByText(ESV_NOTICE)).toBeTruthy();
  });
});
