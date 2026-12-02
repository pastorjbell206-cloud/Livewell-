/**
 * "Short answers" on a question page (components/ShortAnswers.tsx): a page's
 * own Shorts as real buttons; no <video> until one is pressed; the film plays
 * in place (playsInline, the browser's controls, never looping); every spoken
 * line under "Read the words"; the computer-made voice named once; the next
 * Short offered as a button when one ends, and never on a care page, which
 * keeps Find Help under the row; a link from the library opens a Short
 * without starting it; a page with no Shorts shows nothing.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { renderWithProviders } from "@/test/harness";
import { readFilmProgress } from "@/lib/filmLibrary";
import { SHORTS, shortKey, shortsOn } from "@/lib/shorts";
import ShortAnswers from "./ShortAnswers";

const PLAIN = SHORTS.find((s) => !s.care && shortsOn(s.page).length > 1)!.page;
const CARE = "/questions/morality/abuse-and-cover-up";

const cards = (c: HTMLElement) => within(c.querySelector<HTMLElement>(".sa__row")!).getAllByRole("button");

function at(address: string, page: string) {
  const { hook, searchHook } = memoryLocation({ path: address, static: true });
  return renderWithProviders(
    <Router hook={hook} searchHook={searchHook}>
      <ShortAnswers page={page} />
    </Router>,
  );
}

beforeEach(() => window.localStorage.clear());
afterEach(() => window.localStorage.clear());

describe("Short answers", () => {
  it("lists the page's own Shorts as buttons, with no video until one is pressed", () => {
    const { container } = at(PLAIN, PLAIN);
    const mine = shortsOn(PLAIN);
    expect(screen.getByRole("heading", { level: 2, name: "Short answers" })).toBeInTheDocument();
    expect(cards(container)).toHaveLength(mine.length);
    mine.forEach((s, i) => expect(cards(container)[i]).toHaveAccessibleName(new RegExp(`^Play: ${s.hookTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`)));
    expect(container.querySelector("video")).toBeNull();
    expect(container.textContent!.match(/computer-made voice/g)).toHaveLength(1);
    expect(screen.queryByRole("link", { name: "Find Help" })).toBeNull();
  });

  it("plays a pressed Short in place, with its words, and offers the next one only when it ends", async () => {
    const { container } = at(PLAIN, PLAIN);
    const [first, second] = shortsOn(PLAIN);
    fireEvent.click(cards(container)[0]);
    const video = container.querySelector("video")!;
    expect(video).not.toBeNull();
    expect(video.hasAttribute("controls")).toBe(true);
    expect(video.playsInline || video.hasAttribute("playsinline")).toBe(true);
    expect(video.loop).toBe(false);
    expect(video.querySelector("source")!.getAttribute("src")).toMatch(new RegExp(`/shorts/${first.id}\\.mp4$`));
    expect(screen.getByRole("heading", { level: 3, name: first.hookTitle })).toBeInTheDocument();

    const words = container.querySelector("details")!;
    words.open = true;
    fireEvent(words, new Event("toggle"));
    await waitFor(() => expect(within(words).getAllByRole("listitem").length).toBeGreaterThan(3));

    expect(screen.queryByRole("button", { name: /^Play the next film: / })).toBeNull();
    fireEvent.ended(video);
    expect(readFilmProgress()[shortKey(first.id)]?.done).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /^Play the next film: / }));
    expect(screen.getByRole("heading", { level: 3, name: second.hookTitle })).toBeInTheDocument();
    expect(cards(container)[0]).toHaveTextContent("Watched");
  });

  it("offers nothing further on a care page, and keeps Find Help under the row", () => {
    const { container } = at(CARE, CARE);
    expect(screen.getByRole("link", { name: "Find Help" })).toHaveAttribute("href", "/help");
    fireEvent.click(cards(container)[0]);
    fireEvent.ended(container.querySelector("video")!);
    expect(screen.queryByRole("button", { name: /^Play the next film: / })).toBeNull();
    expect(screen.getByRole("link", { name: "Find Help" })).toBeInTheDocument();
  });

  it("opens the Short a link names without starting it", () => {
    const s = shortsOn(PLAIN)[1];
    const { container } = at(`${PLAIN}?short=${s.id}`, PLAIN);
    expect(screen.getByRole("heading", { level: 3, name: s.hookTitle })).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector(".hv__start")).toHaveAccessibleName(/^Play: /);
  });

  it("shows nothing on a page with no Shorts", () => {
    const { container } = at("/questions/morality/what-the-bible-says-about-homosexuality", "/questions/morality/what-the-bible-says-about-homosexuality");
    expect(container.querySelector("[data-short-answers]")).toBeNull();
  });
});
