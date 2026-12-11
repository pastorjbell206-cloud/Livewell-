import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { KEY, KEY_LOCATION, changedLocs, coreUrls, parseSitemap, payload } from "../../../scripts/indexnow.mjs";

describe("IndexNow", () => {
  it("keeps the public key file equal to the key the ping sends", () => {
    const file = fs.readFileSync(path.resolve(__dirname, `../../../client/public/${KEY}.txt`), "utf8").trim();
    expect(file).toBe(KEY);
    expect(KEY_LOCATION).toBe(`https://www.livewellbyjamesbell.co/${KEY}.txt`);
  });

  it("submits a new or redated URL, and the first run stays on the core pages", () => {
    const xml = `<?xml version="1.0"?>
<urlset>
  <url><loc>https://www.livewellbyjamesbell.co/</loc><lastmod>2026-01-01</lastmod></url>
  <url><loc>https://www.livewellbyjamesbell.co/writing/one</loc><lastmod>2026-02-01</lastmod></url>
  <url><loc>https://www.livewellbyjamesbell.co/wisdom/money</loc></url>
</urlset>`;
    const next = parseSitemap(xml);
    const prev = new Map([["https://www.livewellbyjamesbell.co/", "2026-01-01"]]);
    expect(changedLocs(prev, next)).toEqual([
      "https://www.livewellbyjamesbell.co/writing/one",
      "https://www.livewellbyjamesbell.co/wisdom/money",
    ]);
    const first = coreUrls([...next.keys()]);
    expect(first).toEqual([
      "https://www.livewellbyjamesbell.co/",
      "https://www.livewellbyjamesbell.co/writing/one",
    ]);
    expect(first.some((u) => u.includes("/wisdom/"))).toBe(false);
    expect(payload(first).urlList).toHaveLength(2);
  });

  it("asks the vercel.app host for noindex and does not ask it of www", () => {
    const vercel = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../vercel.json"), "utf8"));
    const hostRule = vercel.headers.find((rule) => rule.has?.some((h) => h.value === "livewell-tn9v.vercel.app"));
    expect(hostRule.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex" }]);
    const www = JSON.stringify(vercel.headers.filter((rule) => !rule.has));
    expect(www).not.toContain("X-Robots-Tag");
  });
});
