/**
 * Unknown top-level URLs must not fall through to the app shell.
 * The two SPA rewrites in vercel.json are generated from App.tsx.
 */
import { describe, it, expect } from "vitest";
import { firstSegments, readSpaSources, spaDrift } from "../../../scripts/route-segments.mjs";
import fs from "node:fs";
import path from "node:path";

const vercel = fs.readFileSync(path.resolve(__dirname, "../../../vercel.json"), "utf8");

describe("SPA rewrites", () => {
  it("names every first segment in App.tsx, and nothing else", () => {
    expect(spaDrift(vercel)).toEqual([]);
    const want = firstSegments();
    const sources = readSpaSources(vercel);
    expect(sources).toHaveLength(2);
    expect(want.length).toBeGreaterThan(50);
    expect(want).toContain("about");
    expect(want).toContain("writing");
    expect(want).toContain("books");
    expect(want).not.toContain("wp-admin");
    for (const source of sources) {
      expect(source.match(/^\/\(([^)]+)\)/)?.[1].split("|")).toEqual(want);
    }
    expect(sources[1]).toContain("(?!.*\\.)");
    expect(sources.join("\n")).not.toContain("(?:");
  });
});
