import { describe, expect, it } from "vitest";
import { getArticleSchema, getBookSchema, getOrganizationSchema, getPersonSchema, getWebSiteSchema } from "@/components/SEOMeta";
import { ORG_ID, PERSON_ID, PERSON_SAME_AS, ORG_SAME_AS, SITE_ID } from "@/lib/channels";
import { PRESS_BOOKS, pressBookSchema } from "@/lib/pressBooks";

describe("connected entity graph", () => {
  it("gives Person, Organization and WebSite the stable IDs", () => {
    expect(getPersonSchema()["@id"]).toBe(PERSON_ID);
    expect(getOrganizationSchema()["@id"]).toBe(ORG_ID);
    expect(getWebSiteSchema()["@id"]).toBe(SITE_ID);
    expect(getOrganizationSchema().founder).toEqual({ "@id": PERSON_ID });
    expect(getWebSiteSchema().publisher).toEqual({ "@id": ORG_ID });
  });

  it("keeps person and organization profiles apart", () => {
    expect(PERSON_SAME_AS).toContain("https://substack.com/@jamesbell333289");
    expect(ORG_SAME_AS).toContain("https://www.youtube.com/@livewellbyjamesbell");
    expect(PERSON_SAME_AS.some((u) => ORG_SAME_AS.includes(u))).toBe(false);
  });

  it("points Article and Book authors at the same Person ID, with no ISBN", () => {
    const article = getArticleSchema("Title", "Description long enough for search.", "2026-06-09");
    expect(article.author).toMatchObject({ "@id": PERSON_ID, name: "James Bell" });
    expect(article.publisher).toMatchObject({ "@id": ORG_ID });
    const book = getBookSchema("Blind Spots", "A book.");
    expect(book.author).toMatchObject({ "@id": PERSON_ID });
    expect(JSON.stringify(book)).not.toMatch(/isbn/i);
    for (const press of Object.values(PRESS_BOOKS)) {
      const schema = pressBookSchema(press);
      expect((schema.author as { "@id": string })["@id"]).toBe(PERSON_ID);
      expect(schema.isbn).toBeUndefined();
    }
  });

  it("does not name a former church in the Person description", () => {
    expect(JSON.stringify(getPersonSchema())).not.toMatch(/Fenton|First Baptist|Gather Church|Redemption Church|former atheist/i);
  });
});
