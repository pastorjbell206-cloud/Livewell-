import { describe, expect, it } from "vitest";
import { searchTitle } from "./SEOMeta";

describe("searchTitle", () => {
  it("keeps the short ending on a short title", () => {
    expect(searchTitle("Find Help")).toBe("Find Help | LiveWell");
  });

  it("drops the ending when the page title is already longer than 55 characters", () => {
    const long = "Christians who fought injustice, and what it cost them then";
    expect(long.length).toBeGreaterThan(55);
    expect(searchTitle(long)).toBe(long);
  });

  it("does not add the ending twice", () => {
    expect(searchTitle("Essays by James Bell | LiveWell")).toBe("Essays by James Bell | LiveWell");
  });
});
