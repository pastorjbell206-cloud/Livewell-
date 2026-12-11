/**
 * The calm line that stands wherever books and downloads are listed while
 * giving is open (James, 2026-12-01: "I want the books to be available if
 * people want to support the work. They can."). It says the two ways to
 * give, that no one is turned away, and who a gift goes to, and it carries
 * the one link "Support this work" to /support. Held, it renders nothing.
 *
 * One wording, in one place: the line is SUPPORT_NOTE, and the recipient and
 * tax lines are the giving page's own (lib/giving.json).
 */
import type { ReactNode } from "react";
import { Link } from "wouter";
import { useGivingOpen } from "@/lib/downloadGift";
import { ADVICE_LINE, GIVING, SUPPORT_PATH, SUPPORT_ROOM } from "@/lib/giving";
import "./bookshelf.css";

// Since 2026-12-09 the books are sold (shared/store.ts), so the note no longer speaks of a gift on a book download.
export const SUPPORT_NOTE = "Every page on LiveWell is free to read. If you want to help keep it going, you can give once or every month.";

export default function SupportNote({
  band = "page",
  facts = false,
  children,
}: {
  /** What it sits on: the page, or a charcoal band (dark in both themes). */
  band?: "page" | "charcoal";
  /** Also say who a gift goes to and that it is not tax-deductible, where the page does not already. */
  facts?: boolean;
  /** Other links for the same row, after "Support this work". */
  children?: ReactNode;
}) {
  const giving = useGivingOpen();
  if (!giving) return children ? <p className={`bk-support${band === "charcoal" ? " bk-support--on-dark" : ""}`}><span className="bk-support__links">{children}</span></p> : null;
  return (
    <div className={`bk-support${band === "charcoal" ? " bk-support--on-dark" : ""}`}>
      <p>{SUPPORT_NOTE}</p>
      {facts && (
        <p className="bk-support__facts">
          {GIVING.recipientLine} {GIVING.taxLine} {ADVICE_LINE}
        </p>
      )}
      <p className="bk-support__links">
        <Link href={SUPPORT_PATH} className="btn--text">
          {SUPPORT_ROOM.name}
        </Link>
        {children}
      </p>
    </div>
  );
}
