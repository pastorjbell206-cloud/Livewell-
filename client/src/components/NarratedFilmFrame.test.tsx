import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import library from "@/data/narrated-film-library.json";
import NarratedFilmBody from "./NarratedFilmBody";
import { NarratedFilmHold } from "./NarratedFilmFrame";

type Card = { slug: string; title: string; care?: boolean };
const FILMS = (library as { films: Card[] }).films;

/** Everything that sets the block's height apart from the player and the words: the texts that wrap. */
const texts = (root: HTMLElement, attr: string) => {
  const block = root.querySelector<HTMLElement>(`[${attr}]`)!;
  return {
    title: block.querySelector("h2")!.textContent,
    line: block.querySelector("h2 + p")!.textContent,
    place: block.querySelector(".nf-turn")?.parentElement?.previousElementSibling?.textContent ?? null,
    turns: Array.from(block.querySelectorAll(".nf-turn a")).map((a) => a.textContent),
  };
};

describe("the film block's hold", () => {
  it("holds the same name, line and place in the series as the film that replaces it, for every film", () => {
    expect(FILMS.length).toBeGreaterThan(0);
    for (const f of FILMS) {
      const hold = render(<NarratedFilmHold slug={f.slug} band="bone" />);
      const held = texts(hold.container, "data-narrated-film-hold");
      hold.unmount();
      const body = render(<NarratedFilmBody slug={f.slug} band="bone" />);
      const real = texts(body.container, "data-narrated-film");
      body.unmount();
      expect(held, f.slug).toEqual(real);
    }
  });

  it("shows no link a reader could follow, and says the block is still loading", () => {
    const { container } = render(<NarratedFilmHold slug={FILMS.find((f) => !f.care)!.slug} band="bone" />);
    const block = container.querySelector<HTMLElement>("[data-narrated-film-hold]")!;
    expect(block.getAttribute("aria-busy")).toBe("true");
    expect(block.id).toBe("film");
    for (const a of Array.from(block.querySelectorAll("a"))) expect(a.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("holds nothing for a film it has never heard of", () => {
    const { container } = render(<NarratedFilmHold slug="no-such-film" band="bone" />);
    expect(container.innerHTML).toBe("");
  });
});
