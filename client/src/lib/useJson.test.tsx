/**
 * A page whose file did not arrive must say so and offer a way to try again.
 * It must never sit on "Loading…", and never tell a reader that a page which
 * exists "is not here yet" because a connection dropped.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, renderHook, screen, waitFor, act } from "@testing-library/react";
import App from "@/App";
import { offlineFetch, renderWithProviders } from "@/test/harness";
import { useJson } from "@/lib/useJson";
import NATION from "@/data/nation-pages.json";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.pushState({}, "", "/");
});

describe("useJson", () => {
  it("tells a missing file from one that did not arrive, and tries again", async () => {
    const answers = [() => json({}, 503), () => Promise.reject(new TypeError("network")), () => json({ a: 1 })];
    vi.stubGlobal("fetch", vi.fn(async () => answers.shift()!()));
    const { result } = renderHook(() => useJson<{ a: number }>("/x.json"));
    expect(result.current.failed).toBe(false);
    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(result.current.missing).toBe(false);
    act(() => result.current.retry());
    expect(result.current.failed).toBe(false);
    await waitFor(() => expect(result.current.failed).toBe(true));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.data).toEqual({ a: 1 }));
    expect(result.current.failed).toBe(false);
  });

  it("calls a 404 missing", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({}, 404)));
    const { result } = renderHook(() => useJson("/x.json"));
    await waitFor(() => expect(result.current.missing).toBe(true));
    expect(result.current.failed).toBe(false);
  });

  it("never shows one address the answer to another", async () => {
    vi.stubGlobal("fetch", vi.fn(async (u: string) => (u === "/a.json" ? json({ n: "a" }) : new Promise(() => {}))));
    const { result, rerender } = renderHook(({ u }) => useJson(u), { initialProps: { u: "/a.json" } });
    await waitFor(() => expect(result.current.data).toEqual({ n: "a" }));
    rerender({ u: "/b.json" });
    expect(result.current.data).toBeNull();
  });
});

describe("pages whose data did not arrive", () => {
  it.each([
    ...NATION.map((p) => p.href),
    "/theology/creeds",
    "/theology/how-to-use",
    "/theology/questions",
    "/theology/traditions",
    "/theology/doctrine/sin",
    "/theology/history/desert-and-monastery",
    "/plans/marriage",
    "/studyguides/anxiety",
    "/resources/context/wisdom-and-the-nations",
    "/resources/context/world/honor-and-shame",
  ])("%s says so and offers Try again", async (path) => {
    vi.stubGlobal("fetch", vi.fn(offlineFetch()));
    window.history.pushState({}, "", path);
    renderWithProviders(<App />);
    const again = await screen.findByRole("button", { name: "Try again" }, { timeout: 10_000 });
    expect(document.body.textContent).not.toMatch(/Loading…|not here yet|Not found/);
    fireEvent.click(again);
  }, 20_000);
});

it("a nation essay leads to the ones beside it in the hub's order", async () => {
  vi.stubGlobal("fetch", vi.fn(async (u: string) =>
    String(u).startsWith("/nation/") ? json({ title: "T", subtitle: "S", sections: [{ id: "a", kicker: "K", title: "A", body: "Words." }], furtherReading: [] }) : json({}, 503)));
  window.history.pushState({}, "", NATION[1].href);
  renderWithProviders(<App />);
  const nav = await screen.findByRole("navigation", { name: /Previous and next in Christ/ }, { timeout: 10_000 });
  expect(Array.from(nav.querySelectorAll("a")).map((a) => a.getAttribute("href"))).toEqual([NATION[0].href, NATION[2].href]);
});
