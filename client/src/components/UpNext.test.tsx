/**
 * "Up next": offered under a film only once it has ended, never started by
 * itself, and never on a care page.
 */
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import HostedVideo from "./HostedVideo";
import NarratedFilmBody from "./NarratedFilmBody";
import UpNext from "./UpNext";
import { FILMS, arrivedToPlay, filmPageHref, libraryHref, placeInSeries, playOnArrival } from "@/lib/filmLibrary";

const first = FILMS.find((f) => !f.care && placeInSeries(f.slug)?.next)!;
const care = FILMS.find((f) => f.care);

function playToEnd(container: HTMLElement) {
  fireEvent.click(within(container).getByRole("button", { name: /^(Play|Keep watching)/ }));
  const video = container.querySelector("video")!;
  fireEvent.ended(video);
  return video;
}

describe("the player", () => {
  it("retains playback if the smaller poster and its full-size fallback both fail", () => {
    const { container } = render(
      <HostedVideo src="/movie.mp4" poster="/poster.jpg" title="A film" seconds={65} progressKey="test:poster"
        posterSet={{ srcSet: "/small.jpg 480w, /poster.jpg 960w", sizes: "100vw" }} />
    );
    const poster = container.querySelector("img")!;
    fireEvent.error(poster);
    expect(poster.hasAttribute("srcset")).toBe(false);
    expect(poster.getAttribute("src")).toBe("/poster.jpg");
    fireEvent.error(poster);
    expect(poster.style.visibility).toBe("hidden");
    fireEvent.click(screen.getByRole("button", { name: /^Play: A film/ }));
    expect(container.querySelector("video")?.controls).toBe(true);
  });

  it("has no video until Play, then a captions track, and offers what comes after only at the end", () => {
    const { container } = render(<HostedVideo src="https://x.test/a.mp4" poster="https://x.test/a.jpg" title="A film" seconds={65} progressKey="test:a" captions="/captions/films/a.vtt" after={<p>after the film</p>} />);
    expect(container.querySelector("video")).toBeNull();
    expect(screen.queryByText("after the film")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Play: A film (1 minute 5 seconds)" }));
    const video = container.querySelector("video")!;
    const track = video.querySelector("track")!;
    expect(track.getAttribute("kind")).toBe("captions");
    expect(track.getAttribute("srclang")).toBe("en");
    expect(track.getAttribute("src")).toBe("/captions/films/a.vtt");
    expect(screen.queryByText("after the film")).toBeNull();
    fireEvent.ended(video);
    expect(screen.getByText("after the film")).toBeTruthy();
    // played again: the offer goes
    fireEvent.play(video);
    expect(screen.queryByText("after the film")).toBeNull();
  });

  it("keeps the captions choice on the device", () => {
    window.localStorage.clear();
    render(<HostedVideo src="https://x.test/a.mp4" poster="https://x.test/a.jpg" title="A film" seconds={65} progressKey="test:a" captions="/captions/films/a.vtt" />);
    const cc = screen.getByRole("button", { name: /Captions/ });
    expect(cc.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(cc);
    expect(cc.getAttribute("aria-pressed")).toBe("true");
    expect(window.localStorage.getItem("livewell-captions-v1")).toBe("true");
  });
});

describe("Up next", () => {
  it("names the next film of the series under a narrated film that has ended, as a link that starts nothing by itself", () => {
    const place = placeInSeries(first.slug)!;
    const { container } = render(<NarratedFilmBody slug={first.slug} band="bone" />);
    expect(container.querySelector("[data-up-next]")).toBeNull();
    playToEnd(container);
    const card = container.querySelector<HTMLElement>("[data-up-next]")!;
    expect(within(card).getByText(place.next!.title)).toBeTruthy();
    const play = within(card).getByRole("link", { name: `Play the next film: ${place.next!.title}` });
    expect(play.getAttribute("href")).toBe(filmPageHref(place.next!));
    expect(within(card).getByRole("link", { name: new RegExp(`^Back to the series: ${place.series.name}`) }).getAttribute("href")).toBe(libraryHref({ series: place.series.id }));
    // only the film that was played is on the page
    expect(container.querySelectorAll("video")).toHaveLength(1);
  });

  it("offers nothing after a film on a care page", () => {
    if (!care) return;
    const { container } = render(<NarratedFilmBody slug={care.slug} band="bone" />);
    playToEnd(container);
    expect(container.querySelector("[data-up-next]")).toBeNull();
  });

  it("says so at the end of a series, with the way back", () => {
    render(<UpNext next={null} series="Church history" back="/study/films?series=history" />);
    expect(screen.getByText("That was the last film in Church history.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /^Play/ })).toBeNull();
    expect(screen.getByRole("link", { name: /^Back to the series/ })).toBeTruthy();
  });

  it("starts a film on arrival only when Play was pressed for it a moment before", () => {
    expect(arrivedToPlay("some-film")).toBe(false);
    playOnArrival("some-film", 1000);
    expect(arrivedToPlay("another-film", 1500)).toBe(false);
    expect(arrivedToPlay("some-film", 1500)).toBe(true);
    expect(arrivedToPlay("some-film", 9000)).toBe(false);
  });
});
