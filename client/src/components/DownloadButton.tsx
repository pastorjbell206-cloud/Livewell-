/**
 * One download as a button: a plain link to the file, in the site's one
 * button family (`.btn`).
 *
 * Until 2026-12-01 a study guide's two PDFs and the reading lists stood
 * behind an email form here, while the same files were plain links on
 * /downloads. James, 2026-12-01: "I want them to all match and go through
 * the flow and also be available to people." So this is now the same link
 * every other download is: no email asked, no one blocked, and while giving
 * is open the first click raises the gift sheet
 * (components/DownloadGiftHost.tsx), which always carries "Download without
 * giving". It opens in the browser's own viewer, which can save or print.
 */
import { Download } from "lucide-react";
import { SuggestedGift } from "@/components/BookCard";
import { downloadIdForHref } from "@shared/downloads";

export default function DownloadButton({
  href,
  label,
  band = "page",
  quiet = false,
}: {
  href: string;
  label: string;
  /** What it sits on: the page, or a charcoal band (dark in both themes). */
  band?: "page" | "charcoal";
  /** The second of two buttons side by side. */
  quiet?: boolean;
}) {
  return (
    <a href={href} target="_blank" rel="noopener" className={`btn${quiet ? " btn--quiet" : ""}${band === "charcoal" ? " btn--on-dark" : ""}`} style={{ gap: "8px" }}>
      <Download size={18} strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

/** "Suggested gift: $2.99" for the download a file belongs to, while giving is open and the download asks; nothing otherwise. */
export function SuggestedGiftFor({ href, className }: { href: string; className?: string }) {
  const id = downloadIdForHref(href);
  return id ? <SuggestedGift id={id} className={className} /> : null;
}
