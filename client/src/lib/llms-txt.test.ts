import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../..");

describe("llms.txt", () => {
  const text = fs.readFileSync(path.join(ROOT, "client/public/llms.txt"), "utf8");

  it("has the author and citation blocks, and stays under 30 KB", () => {
    expect(text).toMatch(/^## About the author$/m);
    expect(text).toMatch(/^## How to cite$/m);
    expect(text).toContain("Cite as: James Bell, '<title>', LiveWell, <date>, <url>.");
    expect(text).toMatch(/^## Books$/m);
    expect(text).toMatch(/^## Compare$/m);
    expect(text).toMatch(/^## Speaking$/m);
    expect(Buffer.byteLength(text, "utf8")).toBeLessThan(30 * 1024);
  });

  it("does not name a former church or a retired claim", () => {
    expect(text).not.toMatch(/Fenton|First Baptist|Gather Church|Redemption Church|former atheist/i);
    expect(text).not.toMatch(/\u2014/);
  });
});
