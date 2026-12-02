import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { creedTurn, groupCreeds, type CreedEntry } from "./creeds";

const index: { documents: CreedEntry[] } = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../public/creeds/documents-index.json"), "utf8"));

describe("the order of the creeds and confessions", () => {
  const flat = groupCreeds(index.documents).flatMap(([, entries]) => entries);

  it("keeps every document once, the ecumenical creeds first and each group oldest first", () => {
    expect(flat.length).toBe(index.documents.length);
    expect(new Set(flat.map((d) => d.slug)).size).toBe(flat.length);
    expect(groupCreeds(index.documents)[0][0]).toBe("The Ecumenical Creeds");
    expect(flat[0].slug).toBe("apostles-creed");
  });

  it("turns from one document to its neighbours in that order, and stops at the ends", () => {
    for (let i = 0; i < flat.length; i++) {
      const { prev, next } = creedTurn(index.documents, flat[i].slug);
      expect(prev?.slug ?? null).toBe(flat[i - 1]?.slug ?? null);
      expect(next?.slug ?? null).toBe(flat[i + 1]?.slug ?? null);
    }
    expect(creedTurn(index.documents, "no-such-document")).toEqual({ prev: null, next: null });
  });
});
