/**
 * A page that quotes Scripture says which Bible (2026-12-26). The house rule
 * is the Berean; a page that names the ESV for a quotation carries Crossway's
 * notice as well.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { BSB_NOTICE, ESV_MARKED_NOTICE, ESV_NOTICE, quotesScripture, scriptureNotice } from "@/lib/esv";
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

describe("the translation notice", () => {
  it("is Crossway's own wording, whole", () => {
    render(<EsvNotice />);
    expect(screen.getByText(ESV_NOTICE)).toBeTruthy();
  });

  it("names the Berean on every study guide, and the ESV only where the guide does", () => {
    expect(guides.length).toBeGreaterThan(60);
    for (const { f, raw } of guides) {
      expect((JSON.parse(raw) as { translation?: string }).translation, f).toBe("BSB");
      const notice = scriptureNotice(JSON.stringify(JSON.parse(raw)));
      expect(notice, f).toContain(BSB_NOTICE);
      expect(notice?.includes(ESV_MARKED_NOTICE), f).toBe(/\bESV\b/.test(raw));
    }
  });

  it("changes only the opening words of Crossway's notice", () => {
    expect(ESV_MARKED_NOTICE).toBe(ESV_NOTICE.replace("quotations are", "quotations marked ESV are"));
    expect(ESV_MARKED_NOTICE).not.toBe(ESV_NOTICE);
    expect(scriptureNotice("No Scripture here.")).toBeNull();
  });

  it("stands on an Honest Answer that quotes Scripture", async () => {
    const quoting = ANSWERS.find((a) => quotesScripture(JSON.stringify(a)) && !/\bESV\b/.test(JSON.stringify(a)))!;
    const { default: AnswerPage } = await import("@/pages/AnswerPage");
    const { hook } = memoryLocation({ path: `/answers/${quoting.slug}` });
    render(
      <Router hook={hook}>
        <ThemeProvider>
          <AnswerPage />
        </ThemeProvider>
      </Router>
    );
    expect(screen.getByText(BSB_NOTICE)).toBeTruthy();
  });
});
