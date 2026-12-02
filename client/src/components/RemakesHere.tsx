/**
 * The films remade from a book or an essay, offered on that book's or essay's
 * own page: a short list of links, each to the film's watch page
 * (/study/films/watch/<slug>). Which films belong to a page is the films'
 * own data (lib/remakes.ts, from each film's Script.md); a page with none
 * shows nothing. It sits beside the page's narrated film and changes nothing
 * about it.
 */
import { useId } from "react";
import { Link } from "wouter";
import { Play } from "lucide-react";
import { clock, spokenLength } from "@/lib/filmLibrary";
import { remakeHref, remakesFor } from "@/lib/remakes";

export default function RemakesHere({ page, band = "bone", what = "book" }: { page: string; band?: "bone" | "warm"; what?: "book" | "essay" }) {
  const films = remakesFor(page);
  const id = useId();
  if (!films.length) return null;
  return (
    <section className="no-print" aria-labelledby={id} data-remakes-here={films.length} style={{ background: band === "warm" ? "var(--bone-warm)" : "var(--bone)", padding: "var(--s-5) var(--gutter)" }}>
      <div style={{ maxWidth: "var(--w-content)", margin: "0 auto" }}>
        <div className="eyebrow" style={{ marginBottom: "10px" }}>
          Watch
        </div>
        <h2 id={id} style={{ fontFamily: "var(--F)", fontSize: "var(--fs-h2)", fontWeight: 400, lineHeight: 1.15, color: "var(--ink)", margin: "0 0 6px" }}>
          {films.length === 1 ? `A film from this ${what}` : `Films from this ${what}`}
        </h2>
        <p style={{ fontFamily: "var(--U)", fontSize: "14px", lineHeight: 1.6, color: "var(--ink-muted)", margin: "0 0 var(--s-2)", maxWidth: "68ch" }}>
          The {what}'s own words, cut to a few minutes each. Read aloud by a computer-made voice, not a person. Every word is written under each film.
        </p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--borderdk)" }}>
          {films.map((f) => (
            <li key={f.slug} style={{ borderBottom: "1px solid var(--borderdk)" }}>
              <Link
                href={remakeHref(f)}
                data-remake={f.slug}
                style={{ display: "flex", alignItems: "center", gap: "14px", minHeight: "56px", padding: "10px 0", color: "var(--ink)", textDecoration: "none" }}
              >
                <Play size={16} fill="currentColor" aria-hidden="true" style={{ flex: "none" }} />
                <span style={{ flex: 1, fontFamily: "var(--F)", fontSize: "21px", fontWeight: 500, lineHeight: 1.2 }}>
                  <span className="sr-only">Watch: </span>
                  {f.title}
                </span>
                <span style={{ flex: "none", fontFamily: "var(--U)", fontSize: "13px", color: "var(--ink-muted)", fontVariantNumeric: "tabular-nums" }}>
                  <span aria-hidden="true">{clock(f.seconds)}</span>
                  <span className="sr-only">{spokenLength(f.seconds)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
