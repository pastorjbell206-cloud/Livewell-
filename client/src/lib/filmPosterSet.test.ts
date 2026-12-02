/**
 * The player's poster once the store holds 960-wide copies: with a film
 * named in the list, the picture offers both sizes.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("@/data/film-posters-960.json", () => ({ default: { host: "https://x.test", width: 960, films: ["john-3-16"], remakes: ["a-remade-film"] } }));

import { posterSet } from "./filmThumbs";

describe("posterSet, with copies in the store", () => {
  it("offers the 960 copy and the full poster, sized to the player", () => {
    expect(posterSet("films", "john-3-16", "https://x.test/films/john-3-16-poster.jpg")).toEqual({
      srcSet: "https://x.test/films/john-3-16-poster-960.jpg 960w, https://x.test/films/john-3-16-poster.jpg 1920w",
      sizes: "(min-width: 1000px) 960px, 100vw",
    });
    expect(posterSet("remakes", "a-remade-film", "https://x.test/remakes/a-remade-film-poster.jpg")?.srcSet).toContain("/remakes/a-remade-film-poster-960.jpg 960w");
  });

  it("offers nothing for a film the list does not name, or a picture that is not a poster", () => {
    expect(posterSet("films", "one-story", "https://x.test/films/one-story-poster.jpg")).toBeUndefined();
    expect(posterSet("films", "john-3-16", "https://x.test/films/john-3-16-cover.jpg")).toBeUndefined();
  });
});
