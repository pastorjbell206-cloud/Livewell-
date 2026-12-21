/**
 * /tiktok (pages/TikTok.tsx): every video's link is a live piece in the
 * apologetics library, a video is listed only once its date has come, and
 * the page carries the signup and the ways in.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test/harness";
import type { QIndex } from "@/lib/questions";
import videos from "@/lib/tiktokVideos.json";
import TikTok, { postedVideos } from "./TikTok";

const index = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../../public/questions/index.json"), "utf8"),
) as QIndex;
const live = new Set(index.areas.flatMap((a) => a.pieces.filter((p) => p.live).map((p) => `/questions/${a.slug}/${p.slug}`)));

describe("/tiktok", () => {
  it("links every video to a live piece, once each", () => {
    expect(videos.length).toBeGreaterThan(0);
    for (const v of videos) expect(live.has(v.href), `${v.id} ${v.href}`).toBe(true);
    expect(new Set(videos.map((v) => v.id)).size).toBe(videos.length);
  });

  it("lists a video only once its date has come, newest first", () => {
    expect(postedVideos("2026-12-09")).toEqual([]);
    const two = postedVideos("2026-12-11");
    expect(two.map((v) => v.id)).toEqual(["b02", "b01"]);
    expect(postedVideos("2099-01-01").length).toBe(videos.length);
  });

  it("shows the answers, the signup and the ways in", () => {
    renderWithProviders(<TikTok />);
    expect(screen.getByRole("heading", { level: 1, name: "The full answers" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Did Constantine decide what's in the Bible\?/ }).getAttribute("href")).toBe(
      "/questions/authors/did-constantine-decide-the-bible",
    );
    expect(screen.getByRole("link", { name: "Start where you are" }).getAttribute("href")).toBe("/start");
    expect(document.querySelector('main form[action*="substack.com"]')).toBeTruthy();
  });
});
