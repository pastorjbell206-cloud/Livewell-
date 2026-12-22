/**
 * Cmd+K uses the same site search as the header and /search: a passage, then
 * grouped library hits (Bible, essays, books, answers, study guides).
 */
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";

import { renderWithProviders } from "@/test/harness";
import CommandPalette from "./CommandPalette";

const PUBLIC = path.resolve(__dirname, "../../public");

const diskFetch = (async (input: RequestInfo | URL) => {
  const url = new URL(String(input instanceof Request ? input.url : input), "http://localhost");
  const file = path.join(PUBLIC, decodeURIComponent(url.pathname));
  if (file.startsWith(PUBLIC) && fs.existsSync(file) && fs.statSync(file).isFile()) {
    return new Response(fs.readFileSync(file, "utf8"), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  return new Response("{}", { status: 404, headers: { "Content-Type": "application/json" } });
}) as typeof fetch;

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("Command palette", () => {
  it("opens a Bible passage from a typed reference", async () => {
    vi.stubGlobal("fetch", diskFetch);
    renderWithProviders(<CommandPalette defaultOpen />);
    const input = await screen.findByLabelText("Search essays, books, tools, and pages");
    fireEvent.change(input, { target: { value: "John 3:16" } });
    expect(await screen.findByText("John 3:16")).toBeTruthy();
    expect(screen.getAllByText("Bible").length).toBeGreaterThan(0);
  });

  it("groups site-wide hits from the same index the header search uses", async () => {
    vi.stubGlobal("fetch", diskFetch);
    renderWithProviders(<CommandPalette defaultOpen />);
    const input = await screen.findByLabelText("Search essays, books, tools, and pages");
    fireEvent.change(input, { target: { value: "canon" } });
    await waitFor(() => expect(screen.queryByText("Searching…")).toBeNull(), { timeout: 8000 });
    expect(await screen.findByText(/See all results for "canon"/)).toBeTruthy();
    const labels = Array.from(document.querySelectorAll("[cmdk-group-heading]")).map((n) => n.textContent);
    expect(labels.length).toBeGreaterThan(0);
  });
});
