/**
 * The doctrinal triage badge — first, second, or third order — shown on every
 * doctrine so a reader always knows how much weight a disagreement carries.
 */
import { TRIAGE, type Triage } from "@/lib/theology";

/** `dark`: on a charcoal band, where the triage colours do not read, the badge is drawn in the band's own light ink. */
export function TriageBadge({ triage, withShort = false, dark = false }: { triage: Triage; withShort?: boolean; dark?: boolean }) {
  const t = TRIAGE[triage];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
      <span
        style={{
          fontFamily: "var(--U)", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em",
          textTransform: "uppercase", color: dark ? "var(--charcoal-fg)" : t.color, background: dark ? "transparent" : t.bg,
          border: dark ? "1px solid var(--charcoal-fg-muted)" : `1px solid color-mix(in srgb, ${t.color} 20%, transparent)`, borderRadius: "999px", padding: "4px 12px",
        }}
      >
        {t.label}
      </span>
      {withShort && (
        <span style={{ fontFamily: "var(--B)", fontSize: "13px", color: "var(--ink-muted)", fontStyle: "italic" }}>
          {t.short}
        </span>
      )}
    </span>
  );
}
