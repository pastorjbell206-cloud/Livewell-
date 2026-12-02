import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { navigate } from "wouter/use-browser-location";
import ScrollToTopOnNavigate from "./ScrollToTopOnNavigate";

describe("ScrollToTopOnNavigate", () => {
  let scrollTo: ReturnType<typeof vi.fn>;

  const go = (to: string, opts?: { replace?: boolean }) => act(() => navigate(to, opts));
  const pop = (to: string) =>
    act(() => {
      // What Back does: the address changes first, then popstate fires. No push or replace event.
      window.history.replaceState(null, "", to);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

  beforeEach(() => {
    window.history.replaceState(null, "", "/theology/history/the-apostolic-age");
    scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    render(
      <Router>
        <ScrollToTopOnNavigate />
      </Router>
    );
    scrollTo.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("leaves the page a reader first lands on where the browser put it", () => {
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("starts the next page at its top when only the slug changes", () => {
    go("/theology/history/the-age-of-martyrs");
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
  });

  it("leaves a change of query or hash on the same page alone", () => {
    go("/theology/history/the-apostolic-age?short=abc");
    go("/theology/history/the-apostolic-age#sources");
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("leaves an address that names a part of the next page to followHash", () => {
    go("/tools#self-checks");
    go("/explore/films?short=abc#short-answers");
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("leaves a move that only replaces the address alone", () => {
    go("/connect", { replace: true });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("leaves Back and Forward to the browser, then goes on working", () => {
    go("/answers/one");
    scrollTo.mockClear();
    pop("/theology/history/the-apostolic-age");
    expect(scrollTo).not.toHaveBeenCalled();
    go("/answers/two");
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it("after Back, reaches the remembered depth once the page is long enough", () => {
    vi.useFakeTimers();
    const tall = (h: number) => Object.defineProperty(document.documentElement, "scrollHeight", { value: h, configurable: true });
    const at = (y: number) => Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    tall(12000);
    at(10049);
    act(() => void window.dispatchEvent(new Event("scroll"))); // the foot of lesson 1
    go("/theology/history/the-age-of-martyrs");
    at(0);
    act(() => void window.dispatchEvent(new Event("scroll")));
    scrollTo.mockClear();
    tall(1900); // lesson 1 is loading again, and is short
    at(1114);
    pop("/theology/history/the-apostolic-age");
    act(() => void vi.advanceTimersByTime(300));
    expect(scrollTo).not.toHaveBeenCalled();
    tall(12000); // its words are back
    act(() => void vi.advanceTimersByTime(200));
    expect(scrollTo).toHaveBeenCalledWith({ top: 10049, left: 0, behavior: "instant" });
    vi.useRealTimers();
  });

  it("stops restoring the moment the reader scrolls", () => {
    vi.useFakeTimers();
    const tall = (h: number) => Object.defineProperty(document.documentElement, "scrollHeight", { value: h, configurable: true });
    const at = (y: number) => Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    tall(12000);
    at(9000);
    act(() => void window.dispatchEvent(new Event("scroll")));
    go("/theology/history/the-age-of-martyrs");
    scrollTo.mockClear();
    tall(1900);
    at(1114);
    pop("/theology/history/the-apostolic-age");
    act(() => void window.dispatchEvent(new Event("wheel")));
    tall(12000);
    act(() => void vi.advanceTimersByTime(1000));
    expect(scrollTo).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("still starts the next page at its top after a Back that changed only the hash", () => {
    pop("/theology/history/the-apostolic-age#sources");
    go("/answers/two");
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});
