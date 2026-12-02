/**
 * A study guide's PDFs and the reading lists are plain downloads, like every
 * other file on the site (James, 2026-12-01: "I want them to all match and go
 * through the flow and also be available to people"). Until then an email
 * form stood in front of them here and nowhere else.
 */
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import DownloadButton from "./DownloadButton";
import { asksForGift, downloadIdForHref } from "@shared/downloads";

describe("DownloadButton", () => {
  it("is a plain link to the file: no form, no email, nothing to unlock", () => {
    render(<DownloadButton href="/downloads/studyguides/lament-leader.pdf" label="Leader's Guide (PDF)" />);
    const link = screen.getByRole("link", { name: "Leader's Guide (PDF)" });
    expect(link.getAttribute("href")).toBe("/downloads/studyguides/lament-leader.pdf");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("is a link the gift sheet knows, so it goes through the same flow as the Downloads page", () => {
    for (const href of ["/downloads/studyguides/lament-leader.pdf", "/downloads/studyguides/lament-participant.pdf", "/downloads/reading-paths/skeptic.pdf"]) {
      const id = downloadIdForHref(href);
      expect(id, href).not.toBeNull();
      expect(asksForGift(id!), href).toBe(true);
    }
  });

  it("is never marked to skip the sheet", () => {
    render(<DownloadButton href="/downloads/reading-paths/skeptic.pdf" label="Download the reading list (PDF)" />);
    expect(screen.getByRole("link").hasAttribute("data-gift-skip")).toBe(false);
  });
});
