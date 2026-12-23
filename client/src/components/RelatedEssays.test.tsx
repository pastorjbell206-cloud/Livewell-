import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test/harness";
import { liveShelfEssays } from "@/lib/shelf";
import { GoDeeper, NextEssay, essayInvitation, wayOn } from "./RelatedEssays";

const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href"));

describe("the end of an essay", () => {
  it("sends a parent on to the next question, an answer for a doubting teenager, and an invitation for parents", () => {
    const post = { slug: "why-good-christian-parents-are-losing-their-children" };
    renderWithProviders(<><NextEssay post={post} /><GoDeeper post={post} /></>);
    expect(hrefs()).toEqual(["/writing/excavation-not-demolition", "/answers/when-your-teenager-says-they-dont-believe"]);
    expect(essayInvitation(post).source).toBe("essay-parents");
  });

  it("names a book only where the essay is on its subject", () => {
    renderWithProviders(<GoDeeper post={{ slug: "how-christian-nationalism-rewrites" }} />);
    expect(hrefs()).toEqual(["/questions/morality/is-christian-nationalism-christian", "/books/a-higher-allegiance"]);
  });

  it("leads with help, and sells nothing, after an essay for someone who is hurting", () => {
    for (const slug of ["do-people-who-die-by-suicide-go-to-heaven", "doubt-after-church-abuse", "is-depression-a-spiritual-failure"]) {
      const way = wayOn({ slug });
      expect(way?.deeper.href).toMatch(/^\/help\//);
      expect(way?.book).toBeUndefined();
    }
  });

  it("has a way on for every public essay, and for one James has only just published", () => {
    for (const e of liveShelfEssays()) expect(wayOn(e), e.slug).not.toBeNull();
    expect(wayOn({ slug: "an-essay-from-this-morning", pillar: "politics" })?.deeper.href).toMatch(/^\//);
  });
});
