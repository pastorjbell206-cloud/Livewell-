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

  it("folds a long shelf, lists the reading paths, and does not offer paid study-guide PDFs", async () => {
    const offline = offlineFetch();
    const sheets = Array.from({ length: 12 }, (_, i) => ({ kind: "Worksheet", title: `Sheet ${String(i + 1).padStart(2, "0")}`, summary: "A worksheet.", href: `/help/s${i}`, files: [{ label: "PDF", href: `/downloads/s${i}.pdf` }] }));
    const paid = { kind: "Study guide", title: "Guide 01", summary: "A five-session study.", href: "/studyguides/g0", files: [{ label: "Leader's guide", href: "/downloads/studyguides/g0-leader.pdf" }] };
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) =>
      String(input) === "/catalogue/index.json"
        ? new Response(JSON.stringify({ generatedAt: "2026-12-01", essaysFrom: "static-library", counts: {}, items: [...sheets, paid] }), { status: 200, headers: { "Content-Type": "application/json" } })
        : offline(input, init),
    ));
    const user = userEvent.setup();
    renderWithProviders(<Downloads />);
    await untilDrawn(() => document.getElementById("worksheet-title") !== null);

    expect(screen.getByText("Sheet 06")).toBeInTheDocument();
    expect(screen.queryByText("Sheet 07")).toBeNull();
    expect(screen.queryByText("Guide 01")).toBeNull();
    await user.click(screen.getByRole("button", { name: /Show all 12/ }));
    expect(screen.getByText("Sheet 12")).toBeInTheDocument();

    expect(document.getElementById("reading-path-title")).not.toBeNull();
    expect(screen.getByRole("link", { name: "The Skeptic's Reading Path: PDF" })).toHaveAttribute("href", "/downloads/reading-paths/skeptic.pdf");

    await user.type(screen.getByLabelText("Find a book or a printable"), "sheet");
    expect(await screen.findByText("Sheet 12")).toBeInTheDocument();
  });
});
