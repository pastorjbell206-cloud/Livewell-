import { ESV_NOTICE } from "@/lib/esv";

/**
 * The line under a page that quotes Scripture, naming its Bible (lib/esv says
 * which). Crossway's notice unless told otherwise. It prints with the page,
 * since the quotations do.
 */
export default function EsvNotice({ measure = "var(--w-prose)", inset = false, text = ESV_NOTICE }: { measure?: string; inset?: boolean; text?: string }) {
  return (
    <p
      className="essay-esv-notice"
      style={{
        maxWidth: measure,
        margin: "var(--s-4) auto 0",
        padding: inset ? "0 var(--gutter)" : undefined,
        fontFamily: "var(--U)",
        fontSize: "12px",
        lineHeight: 1.6,
        color: "var(--ink-muted)",
      }}
    >
      {text}
    </p>
  );
}
