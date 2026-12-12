/**
 * /downloads, made easy to scan (2026-12-01): one finder for books and
 * printables, long shelves folded to their first six, and the four reading
 * paths on a shelf of their own. In its own file because the catalogue is
 * fetched once for each page load (lib/catalogue.ts).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { offlineFetch, renderWithProviders, untilDrawn } from "@/test/harness";
import Downloads from "./Downloads";

describe("the Downloads page, found and folded", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("finds a book as well as a printable, folds a long shelf, and lists the reading paths", async () => {
    const offline = offlineFetch();
    const guides = Array.from({ length: 12 }, (_, i) => ({ kind: "Study guide", title: `Guide ${String(i + 1).padStart(2, "0")}`, summary: "A five-session study.", href: `/studyguides/g${i}`, files: [{ label: "Leader's guide", href: `/downloads/studyguides/g${i}-leader.pdf` }] }));
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) =>
      String(input) === "/catalogue/index.json"
        ? new Response(JSON.stringify({ generatedAt: "2026-12-01", essaysFrom: "static-library", counts: {}, items: guides }), { status: 200, headers: { "Content-Type": "application/json" } })
        : offline(input, init),
    ));
    const user = userEvent.setup();
    renderWithProviders(<Downloads />);
    await untilDrawn(() => document.getElementById("study-guide-title") !== null);

    // Twelve guides: six shown, then all of them.
    expect(screen.getByText("Guide 06")).toBeInTheDocument();
    expect(screen.queryByText("Guide 07")).toBeNull();
    await user.click(screen.getByRole("button", { name: /Show all 12/ }));
    expect(screen.getByText("Guide 12")).toBeInTheDocument();

    // The reading paths, which the catalogue does not list, have a shelf.
    expect(document.getElementById("reading-path-title")).not.toBeNull();
    expect(screen.getByRole("link", { name: "The Skeptic's Reading Path: PDF" })).toHaveAttribute("href", "/downloads/reading-paths/skeptic.pdf");

    // The finder answers with a book by its title, and with every matching printable unfolded.
    await user.type(screen.getByLabelText("Find a book or a printable"), "deconstruction");
    expect(await screen.findByText(/1 download matches "deconstruction"/)).toBeInTheDocument();
    expect(document.getElementById("dl-book-matches-title")).not.toBeNull();
    await user.clear(screen.getByLabelText("Find a book or a printable"));
    await user.type(screen.getByLabelText("Find a book or a printable"), "guide");
    expect(await screen.findByText("Guide 12")).toBeInTheDocument();
  });
});
