/**
 * The Injustice Timeline (/justice/timeline). A long, honest reckoning with the
 * injustices of history: those committed in the name of Christ and by the
 * church, those of empire and colonialism, those of unrestrained markets and
 * greed, and those of communism and forced utopia and nationalism. The point is
 * the prophetic thesis made visible: no human system, and no tribe, and not the
 * church itself, is the kingdom of God. The cross judges them all. Filterable by
 * category, chronological. Data: /justice/timeline.json.
 *
 * The events are grouped by the era each one names, and each era is a row
 * that opens in place (bible-explore/shared.tsx, Fold and useFolds, as on the
 * Bible's timeline): the first era is open, a filter opens every era it finds
 * something in, and a "#hash" naming an event opens its era and lands on it.
 * Every event, sentence and link is on the page once its row is open.
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import InnerHead from "@/components/art/InnerHead";
import { LoadFailed } from "@/components/LoadFailed";
import { fetchJson } from "@/lib/fetch-json";
import { Fold, useFolds } from "../bible-explore/shared";
import "../bible-explore/explore.css";

interface Event { year: string; sortYear: number; era: string; title: string; category: string; summary: string; scale: string; theReckoning: string; }
interface Data { intro: string; events: Event[]; closing: string; }

/** An address for an event or an era, from its own words ("the-sack-of-constantinople"). */
export const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const eraId = (era: string) => `era-${slugOf(era)}`;

const CATEGORIES: Record<string, { label: string; color: string }> = {
  church: { label: "In the Name of Christ", color: "var(--accent-oxide)" },
  empire: { label: "Empire and Colonialism", color: "var(--accent-umber)" },
  capitalism: { label: "Markets and Greed", color: "var(--accent-amber)" },
  communism: { label: "Communism and Forced Utopia", color: "var(--accent-violet)" },
  nation: { label: "Nation and Ideology", color: "var(--accent-slate)" },
};

const wrap = { maxWidth: "var(--w-default)", margin: "0 auto" } as const;

function EventCard({ e }: { e: Event }) {
  const cat = CATEGORIES[e.category] ?? { label: e.category, color: "var(--ink-muted)" };
  return (
    <div id={slugOf(e.title)} tabIndex={-1} style={{ position: "relative", paddingLeft: "26px", scrollMarginTop: "90px", outline: "none" }}>
      <span aria-hidden style={{ position: "absolute", left: "-7px", top: "8px", width: "12px", height: "12px", borderRadius: "50%", background: cat.color, border: "2px solid var(--bone)" }} />
      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderLeft: `3px solid ${cat.color}`, borderRadius: "var(--radius-sm)", padding: "var(--s-4)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "8px", marginBottom: "8px" }}>
          <span style={{ fontFamily: "var(--F)", fontSize: "20px", fontWeight: 500, color: "var(--ink)" }}>{e.title}</span>
          <span style={{ fontFamily: "var(--U)", fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", color: cat.color }}>{e.year}</span>
        </div>
        <span style={{ display: "inline-block", fontFamily: "var(--U)", fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: cat.color, background: `color-mix(in srgb, ${cat.color} 10%, transparent)`, borderRadius: "999px", padding: "3px 10px", marginBottom: "10px" }}>{cat.label}</span>
        <p style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.7, color: "var(--ink)", marginBottom: e.scale ? "8px" : "10px" }}>{e.summary}</p>
        {e.scale && <p style={{ fontFamily: "var(--B)", fontSize: "13px", lineHeight: 1.6, color: "var(--ink-muted)", marginBottom: "10px" }}><strong style={{ color: "var(--ink)" }}>Scale. </strong>{e.scale}</p>}
        <p style={{ fontFamily: "var(--B)", fontSize: "14px", lineHeight: 1.65, color: "var(--ink-muted)", fontStyle: "italic", borderTop: "1px solid var(--border)", paddingTop: "10px" }}>{e.theReckoning}</p>
      </div>
    </div>
  );
}

/**
 * The events shown (already in order of years), one row an era, the eras in
 * the order their first event comes. `narrowed` (a filter is on) opens every
 * era that holds something.
 */
export function TimelineEras({ events, narrowed = false }: { events: Event[]; narrowed?: boolean }) {
  const eras = useMemo(() => {
    const m = new Map<string, Event[]>();
    for (const e of events) m.set(e.era, [...(m.get(e.era) ?? []), e]);
    return Array.from(m.entries());
  }, [events]);
  const eraOf = useMemo(() => new Map(events.map((e) => [slugOf(e.title), eraId(e.era)])), [events]);
  const folds = useFolds(eras.map(([era]) => eraId(era)), { openAll: narrowed, groupOf: (id) => eraOf.get(id) });
  return (
    <div className="bx-folds">
      {eras.map(([era, list]) => {
        const id = eraId(era);
        return (
          <Fold key={id} id={id} title={era} count={`${list.length} ${list.length === 1 ? "event" : "events"}`} open={folds.isOpen(id)} onToggle={() => folds.toggle(id)}>
            <div style={{ borderLeft: "2px solid var(--border)", marginLeft: "8px", display: "flex", flexDirection: "column", gap: "16px", paddingLeft: "0" }}>
              {list.map((e) => <EventCard key={slugOf(e.title)} e={e} />)}
            </div>
          </Fold>
        );
      })}
    </div>
  );
}

export default function PropheticTimeline() {
  const [data, setData] = useState<Data | null>(null);
  const [filter, setFilter] = useState<string>("all");

  // A file that does not come is said so, with a retry, never "Loading…" for good.
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let live = true;
    fetchJson<Data>("/justice/timeline.json", (x): x is Data => !!x && Array.isArray((x as Data).events))
      .then((d) => { if (live) setData(d); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [nonce]);

  const events = useMemo(() => {
    const all = [...(data?.events ?? [])].sort((a, b) => a.sortYear - b.sortYear);
    return filter === "all" ? all : all.filter((e) => e.category === filter);
  }, [data, filter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const e of data?.events ?? []) c[e.category] = (c[e.category] ?? 0) + 1;
    return c;
  }, [data]);

  return (
    <Layout>
      <SEOMeta
        title="Timeline of Injustice, Inside the Church and Out"
        description="A long reckoning with the injustices of history: those done in the name of Christ, of empire, of markets, of forced utopia. No system is the kingdom."
        url="https://www.livewellbyjamesbell.co/justice/timeline"
      />

      <InnerHead path="/justice/timeline" title="A timeline of injustice, in the church and outside it" line="No one's hands are clean." plate="basilica">
        {data && data.intro.split("\n\n").map((p, i) => <p key={i} className="pg-head__lede">{p}</p>)}
      </InnerHead>

      {/* FILTERS */}
      <section style={{ background: "var(--bone)", padding: "var(--s-4) var(--s-4) 0" }}>
        <div style={{ ...wrap, display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button type="button" onClick={() => setFilter("all")} aria-pressed={filter === "all"}
            style={{ fontFamily: "var(--U)", fontSize: "13px", fontWeight: 600, minHeight: "44px", padding: "8px 14px", borderRadius: "999px", cursor: "pointer", border: `1px solid ${filter === "all" ? "var(--mustard)" : "var(--border)"}`, background: filter === "all" ? "var(--bone-warm)" : "transparent", color: "var(--ink)" }}>
            All{data ? ` · ${data.events.length}` : ""}
          </button>
          {Object.entries(CATEGORIES).map(([id, c]) => counts[id] ? (
            <button key={id} type="button" onClick={() => setFilter(id)} aria-pressed={filter === id}
              style={{ fontFamily: "var(--U)", fontSize: "13px", fontWeight: 600, minHeight: "44px", padding: "8px 14px", borderRadius: "999px", cursor: "pointer", border: `1px solid ${filter === id ? c.color : "var(--border)"}`, background: filter === id ? c.color : "transparent", color: filter === id ? "var(--bone)" : "var(--ink)" }}>
              {c.label} · {counts[id]}
            </button>
          ) : null)}
        </div>
      </section>

      {/* TIMELINE */}
      <section style={{ background: "var(--bone)", padding: "var(--s-5) var(--s-4) var(--s-6)" }}>
        <div style={wrap}>
          {!data && !failed && <p style={{ fontFamily: "var(--U)", color: "var(--ink-muted)", textAlign: "center", padding: "var(--s-6) 0" }} role="status">Loading the reckoning…</p>}
          {!data && failed && <LoadFailed what="The timeline" onRetry={() => { setFailed(false); setNonce((n) => n + 1); }} backHref="/theology/history" backLabel="Back to Church history" />}
          {data && <TimelineEras events={events} narrowed={filter !== "all"} />}
        </div>
      </section>

      {/* CLOSING */}
      {data?.closing && (
        <section style={{ background: "var(--charcoal)", padding: "var(--s-6) var(--s-4)", color: "var(--charcoal-fg)" }}>
          <div style={wrap}>
            <div className="eyebrow" style={{ color: "var(--mustard)", marginBottom: "10px" }}>The verdict</div>
            {data.closing.split("\n\n").map((p, i) => <p key={i} style={{ fontFamily: "var(--F)", fontSize: "clamp(20px, 2.8vw, 26px)", fontWeight: 400, lineHeight: 1.5, color: "var(--charcoal-fg)", maxWidth: "60ch", marginBottom: "14px" }}>{p}</p>)}
            <div style={{ marginTop: "var(--s-4)", display: "flex", flexWrap: "wrap", gap: "4px 24px" }}>
              <Link href="/justice/witnesses" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", fontFamily: "var(--U)", fontWeight: 600, color: "var(--mustard)" }}>Christians who fought injustice →</Link>
              <Link href="/theology/history" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", fontFamily: "var(--U)", fontWeight: 600, color: "var(--mustard)" }}>Church history →</Link>
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
