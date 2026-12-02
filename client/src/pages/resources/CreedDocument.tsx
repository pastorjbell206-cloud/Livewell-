/**
 * Renders one creed/confession from client/public/creeds/documents/<slug>.json
 * at /resources/creeds/:slug: the Bell-voice introduction, the full
 * public-domain text in serif, then plain-language notes on the loaded phrases.
 */
import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import { Prose } from "@/lib/prose";
import { SEOMeta } from "@/components/SEOMeta";
import PageEndNav from "@/components/PageEndNav";
import { RefText } from "@/components/VerseRef";
import TurnNav from "@/components/TurnNav";
import { LoadFailed } from "@/components/LoadFailed";
import { fetchJson } from "@/lib/fetch-json";
import { nameForHref } from "@/lib/siteCatalog";
import { creedTurn, isCreedIndex, type CreedEntry } from "@/lib/creeds";

const wrap = { maxWidth: "var(--w-prose)", margin: "0 auto" } as const;

interface Annotation { phrase: string; note: string }
interface Doc {
  slug: string; title: string; subtitle: string; group: string; date: string;
  intro: string; text: string; annotations?: Annotation[];
}

export default function CreedDocument() {
  const [, params] = useRoute("/resources/creeds/:slug");
  const slug = params?.slug;
  // Result tagged with the slug it answered; data/failed derived per render,
  // so a new slug resets the view without a synchronous setState in the effect.
  const [result, setResult] = useState<{ slug: string; data: Doc | null } | null>(null);
  const [nonce, setNonce] = useState(0);
  // The library's list, for the documents on either side of this one. The page reads without it.
  const [index, setIndex] = useState<CreedEntry[]>([]);

  useEffect(() => {
    if (!slug) return;
    let live = true;
    fetchJson<Doc>(`/creeds/documents/${slug}.json`)
      .then((d) => { if (live) setResult({ slug, data: d || null }); })
      .catch(() => { if (live) setResult({ slug, data: null }); });
    return () => { live = false; };
  }, [slug, nonce]);

  useEffect(() => {
    let live = true;
    fetchJson("/creeds/documents-index.json", isCreedIndex)
      .then((d) => { if (live) setIndex(d.documents); })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  const data = result && result.slug === slug ? result.data : null;
  const missing = !!result && result.slug === slug && result.data === null;
  const turn = slug ? creedTurn(index, slug) : { prev: null, next: null };
  const turnTo = (d: CreedEntry | null) => (d ? { href: `/resources/creeds/${d.slug}`, title: d.title } : null);

  return (
    <Layout>
      {data && <SEOMeta title={`${data.title} — Full Text with Notes`} description={data.subtitle} url={`https://www.livewellbyjamesbell.co/resources/creeds/${slug}`} />}

      <section style={{ background: "var(--charcoal)", padding: "var(--s-6) var(--s-4) var(--s-5)", color: "var(--charcoal-fg)" }}>
        <div style={wrap}>
          <Place path={`/resources/creeds/${slug ?? ""}`} after={data?.date} dark style={{ marginBottom: "16px" }} />
          <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(30px, 5vw, 50px)", fontWeight: 400, lineHeight: 1.06, letterSpacing: "-0.025em", marginBottom: "14px" }}>{data?.title ?? (missing ? "This document" : "Loading…")}</h1>
          {data?.subtitle && <p style={{ fontFamily: "var(--B)", fontSize: "17px", lineHeight: 1.7, color: "var(--charcoal-fg-muted)" }}>{data.subtitle}</p>}
        </div>
      </section>

      {data && (
        <>
          <section style={{ background: "var(--bone)", padding: "var(--s-5) var(--s-4)" }}>
            <div style={wrap}>
              {/* These pages quote no translation, so a reference opens its verses in a sheet. */}
              <Prose text={data.intro} verseRefs="sheet" />
            </div>
          </section>

          <section style={{ background: "var(--bone-warm)", padding: "var(--s-5) var(--s-4)" }}>
            <div style={wrap}>
              <div className="eyebrow" style={{ color: "var(--mustard-text)", marginBottom: "var(--s-3)" }}>The text</div>
              {data.text.split("\n\n").map((p, i) => (
                <p key={i} style={{ fontFamily: "var(--F)", fontSize: "19px", lineHeight: 1.7, color: "var(--ink)", maxWidth: "62ch", marginBottom: "18px" }}><RefText text={p} /></p>
              ))}
            </div>
          </section>

          {data.annotations && data.annotations.length > 0 && (
            <section style={{ background: "var(--bone)", padding: "var(--s-5) var(--s-4)" }}>
              <div style={wrap}>
                <div className="eyebrow" style={{ color: "var(--mustard-text)", marginBottom: "var(--s-3)" }}>Notes on the language</div>
                {data.annotations.map((a, i) => (
                  <div key={i} style={{ borderLeft: "2px solid var(--mustard)", paddingLeft: "16px", marginBottom: "var(--s-3)" }}>
                    <div style={{ fontFamily: "var(--F)", fontSize: "18px", fontStyle: "italic", color: "var(--ink)", marginBottom: "6px" }}>{a.phrase}</div>
                    <p style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.7, color: "var(--ink)", margin: 0 }}><RefText text={a.note} /></p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="no-print" style={{ background: "var(--bone)", padding: "0 var(--s-4)" }}>
            <div style={wrap}>
              <TurnNav prev={turnTo(turn.prev)} next={turnTo(turn.next)} label="The document before and the document after" prevLabel="Before this" nextLabel="Next document" />
            </div>
          </section>

          <PageEndNav back={{ href: "/resources/creeds" }} next={[{ href: "/theology/creeds", label: nameForHref("/theology/creeds") ?? "The creeds in brief" }]} />
        </>
      )}
      {missing && (
        <section style={{ background: "var(--bone)", padding: "var(--s-5) var(--s-4)" }}>
          <LoadFailed what="This document" onRetry={() => setNonce((n) => n + 1)} backHref="/resources/creeds" backLabel="Back to Creeds and confessions" />
        </section>
      )}
    </Layout>
  );
}
