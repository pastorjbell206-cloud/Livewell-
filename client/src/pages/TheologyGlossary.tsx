/**
 * Theology glossary (/theology/glossary). A searchable, alphabetical glossary
 * of the technical terms a new believer meets across the section, each defined
 * warmly and linked to its doctrine where one applies. Data:
 * /theology/theology-glossary.json.
 */
import { useEffect, useMemo, useState } from "react";
import { scrollBehavior } from "@/lib/motion";
import { Link } from "wouter";
import { Search } from "lucide-react";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import AlsoIn from "@/components/art/AlsoIn";
import InnerHead from "@/components/art/InnerHead";
import { LoadFailed } from "@/components/LoadFailed";
import { fetchJson } from "@/lib/fetch-json";
import { trailFor } from "@/lib/pagePlace";
import { DOCTRINE_INDEX } from "@/lib/theology";

interface Term { term: string; pronunciation: string; short: string; definition: string; seeAlso: string[]; doctrine: string; }

const wrap = { maxWidth: "var(--w-default)", margin: "0 auto" } as const;
/** The way up from the glossary, as the map has it: its room, or its door. */
const PLACE = trailFor("/theology/glossary");
const UP = PLACE?.room ?? PLACE?.door ?? { name: "Questions", href: "/topics" };
const isGlossary = (x: unknown): x is { terms: Term[] } => !!x && Array.isArray((x as { terms?: unknown }).terms);
/** A term's place on the page: the address a search result or a "See also" opens. */
const termId = (term: string) => term.toLowerCase().replace(/\s+/g, "-");
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });

export default function TheologyGlossary() {
  const [terms, setTerms] = useState<Term[]>([]);
  const [q, setQ] = useState("");
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let live = true;
    fetchJson("/theology/theology-glossary.json", isGlossary)
      .then((d) => { if (live) { setTerms(d.terms); setFailed(false); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [nonce]);

  // Scroll to a term if the URL carries its anchor (used by search deep links).
  useEffect(() => {
    if (terms.length === 0) return;
    const hash = window.location.hash.replace("#", "");
    if (hash) setTimeout(() => go(hash), 80);
  }, [terms]);

  // The terms the page holds, so a "See also" is a link only where its term is here.
  const known = useMemo(() => new Set(terms.map((t) => t.term.toLowerCase())), [terms]);
  const docTitle = (slug: string) => DOCTRINE_INDEX.find((d) => d.slug === slug && d.ready)?.title;

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return terms;
    return terms.filter((t) => t.term.toLowerCase().includes(needle) || t.short.toLowerCase().includes(needle) || t.definition.toLowerCase().includes(needle));
  }, [terms, q]);

  const groups = useMemo(() => {
    const map = new Map<string, Term[]>();
    for (const t of [...filtered].sort((a, b) => a.term.localeCompare(b.term))) {
      const letter = t.term[0].toUpperCase();
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push(t);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <Layout>
      <SEOMeta
        title="Theology Glossary: Christian Terms in Plain Words"
        description="A searchable glossary of theological terms, from atonement to the Trinity, each defined in plain words and linked to the doctrine it belongs to."
        url="https://www.livewellbyjamesbell.co/theology/glossary"
      />

      <InnerHead path="/theology/glossary" title="Theology glossary" line="Every word, explained plainly." plate="book">
        <p className="pg-head__lede">
          Theology has a vocabulary, and nobody is born knowing it. Here is every term in this section, defined the way a good pastor would explain it across a table. Search for one, or read straight through.
        </p>
      </InnerHead>

      <section style={{ background: "var(--charcoal)", padding: "var(--s-5) var(--gutter)", color: "var(--charcoal-fg)" }}>
        <div style={wrap}>
          <div style={{ position: "relative", maxWidth: "440px" }}>
            <Search size={18} aria-hidden style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--ink-muted)" }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms…" aria-label="Search glossary"
              style={{ width: "100%", fontFamily: "var(--B)", fontSize: "16px", padding: "12px 16px 12px 42px", borderRadius: "var(--radius-sm)", border: "1px solid var(--charcoal-line)", background: "var(--bone)", color: "var(--ink)" }} />
          </div>
          {terms.length > 0 && <p style={{ fontFamily: "var(--U)", fontSize: "13px", color: "var(--charcoal-fg-muted)", marginTop: "12px" }}>{filtered.length} of {terms.length} terms</p>}
          {groups.length > 1 && (
            <nav aria-label="Go to a letter" className="gl-letters">
              {groups.map(([letter]) => (
                <a key={letter} href={`#letter-${letter}`} onClick={(e) => { e.preventDefault(); go(`letter-${letter}`); }}>
                  {letter}
                </a>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-5) var(--s-4) var(--s-7)" }}>
        <div style={wrap}>
          {terms.length === 0 && failed && <LoadFailed what="The glossary" onRetry={() => { setFailed(false); setNonce((n) => n + 1); }} backHref={UP.href} backLabel={`Back to ${UP.name}`} />}
          {terms.length === 0 && !failed && <p style={{ fontFamily: "var(--U)", color: "var(--ink-muted)", textAlign: "center", padding: "var(--s-6) 0" }} role="status">Loading the glossary…</p>}
          {terms.length > 0 && filtered.length === 0 && <p style={{ fontFamily: "var(--B)", color: "var(--ink-muted)", textAlign: "center", padding: "var(--s-6) 0" }}>No term matches that. Try another word.</p>}
          {groups.map(([letter, items]) => (
            <div key={letter} style={{ marginBottom: "var(--s-5)" }}>
              <h2 id={`letter-${letter}`} style={{ fontFamily: "var(--F)", fontSize: "28px", fontWeight: 400, color: "var(--mustard-text)", marginBottom: "var(--s-3)", paddingBottom: "6px", borderBottom: "2px solid var(--mustard)", scrollMarginTop: "90px" }}>{letter}</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {items.map((t) => (
                  <div key={t.term} id={termId(t.term)} style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "var(--s-4)", scrollMarginTop: "90px" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "10px", marginBottom: "6px" }}>
                      <span style={{ fontFamily: "var(--F)", fontSize: "21px", fontWeight: 500, color: "var(--ink)" }}>{t.term}</span>
                      {t.pronunciation && <span style={{ fontFamily: "var(--B)", fontSize: "13px", fontStyle: "italic", color: "var(--ink-muted)" }}>{t.pronunciation}</span>}
                    </div>
                    <p style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.5, color: "var(--ink)", fontWeight: 500, marginBottom: "8px" }}>{t.short}</p>
                    <p style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.7, color: "var(--ink-muted)", maxWidth: "68ch" }}>{t.definition}</p>
                    {(t.seeAlso?.length > 0 || t.doctrine) && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginTop: "12px", paddingTop: "10px", borderTop: "1px solid var(--border)" }}>
                        {t.doctrine && docTitle(t.doctrine) && (
                          <Link href={`/theology/doctrine/${t.doctrine}`} style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", fontFamily: "var(--U)", fontSize: "13px", fontWeight: 600, color: "var(--mustard-text)" }}>In: {docTitle(t.doctrine)} →</Link>
                        )}
                        {t.seeAlso?.length > 0 && (
                          <span className="gl-see" style={{ fontFamily: "var(--B)", fontSize: "13px", color: "var(--ink-muted)" }}>
                            See also:{" "}
                            {t.seeAlso.map((name, i) => (
                              <span key={name}>
                                {i > 0 && ", "}
                                {known.has(name.toLowerCase()) ? (
                                  <a href={`#${termId(name)}`} onClick={(e) => { e.preventDefault(); setQ(""); window.history.replaceState(null, "", `#${termId(name)}`); requestAnimationFrame(() => go(termId(name))); }}>
                                    {name}
                                  </a>
                                ) : (
                                  name
                                )}
                              </span>
                            ))}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      {terms.length > 0 && <AlsoIn path="/theology/glossary" />}
    </Layout>
  );
}
