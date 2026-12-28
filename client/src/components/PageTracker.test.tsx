/** A visit's referrer belongs to its first page, or Google is counted once a page. */
import { afterEach, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import PageTracker from "./PageTracker";

afterEach(() => vi.unstubAllGlobals());

it("sends the referrer with the landing page only", () => {
  const fetchMock = vi.fn((_url: string, _init: { body: string }) => Promise.resolve(new Response("{}")));
  vi.stubGlobal("fetch", fetchMock);
  Object.defineProperty(document, "referrer", { value: "https://www.google.com/", configurable: true });
  const { hook, navigate } = memoryLocation({ path: "/wisdom/anxiety" });
  render(<Router hook={hook}><PageTracker /></Router>);
  act(() => navigate("/books"));
  const sent = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body));
  expect(sent.map((b) => [b.path, b.referrer])).toEqual([
    ["/wisdom/anxiety", "https://www.google.com/"],
    ["/books", null],
  ]);
});
