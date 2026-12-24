import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import { capDescription } from "@/components/SEOMeta";
import { doctrineSearchDescription } from "./doctrineHead";

const ROOT = path.resolve(__dirname, "../../..");

/** The same trim prerender-heads.mjs uses for Study Bible doctrine heads. */
function prerenderTrim(t: string, n = 158): string {
  const x = String(t ?? "").replace(/\s+/g, " ").trim();
  return x.length > n ? `${x.slice(0, n - 1).replace(/\s+\S*$/, "")}…` : x;
}

describe("doctrine search descriptions", () => {
  it("matches the prerendered description on every Study Bible doctrine, including canon", () => {
    const doctrines = JSON.parse(fs.readFileSync(path.join(ROOT, "client/public/bible/doctrines.json"), "utf8")).doctrines as {
      id: string;
      summary: string;
    }[];
    expect(doctrines.some((d) => d.id === "canon")).toBe(true);
    for (const d of doctrines) {
      expect(capDescription(doctrineSearchDescription(d.summary)), d.id).toBe(capDescription(prerenderTrim(d.summary)));
    }
    const canon = doctrines.find((d) => d.id === "canon")!;
    expect(capDescription(doctrineSearchDescription(canon.summary))).not.toBe("Which books belong in the Bible, and why?");
  });
});
