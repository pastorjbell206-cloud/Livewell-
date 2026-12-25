import { ESV_NOTICE } from "@/lib/esv";

/**
 * Crossway's notice under a page that quotes the ESV (lib/esv says which).
 * It prints with the page, since the quotations do.
 */
export default function EsvNotice({ measure = "var(--w-prose)", inset = false }: { measure?: string; inset?: boolean }) {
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
      {ESV_NOTICE}
    </p>
  );
}
