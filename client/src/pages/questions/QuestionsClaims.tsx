/**
 * /questions/claims: every claim the library answers, by claim, with the
 * person and the work it comes from and a link to the piece that treats it
 * (built from the pieces' `claims`, through the manifest). About claims, not
 * people: no portrait, no label for the person. Pending rules as the room:
 * while the room is pending this page is too, and lists pending claims.
 *
 * The page is some 47 phone screens of claims, so a find box comes first: it
 * matches a claim's own words, the person, the work, or the question that
 * answers it, and nothing else is changed by it.
 */
import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Search } from "lucide-react";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { LoadFailed } from "@/components/LoadFailed";
import { QUESTIONS_ROOM, fetchQuestionsIndex, pieceHref } from "@/lib/questions";
import { ReviewLine, Waiting, useQFile } from "./parts";
import "./questions.css";

export default function QuestionsClaims() {
  const { data, failed, loading, retry } = useQFile("index", fetchQuestionsIndex);
  const pending = !data?.roomLive;
  const [find, setFind] = useState("");
  const words = find.toLowerCase().split(/\s+/).filter(Boolean);
  const all = (data?.claims ?? []).filter((c) => c.live || pending);
  const claims = words.length
    ? all.filter((c) => {
        const hay = `${c.claim} ${c.proponent} ${c.work} ${c.year} ${c.question}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      })
    : all;
  const areas = (data?.areas ?? []).filter((a) => claims.some((c) => c.area === a.slug));

  return (
    <Layout>
      <SEOMeta
        title="Look up a claim"
        description="Claims made against the Christian faith, each with the work it comes from and a link to the page that answers it."
        url="https://www.livewellbyjamesbell.co/questions/claims"
        noindex={pending}
      />
      <Waiting when={loading} />
      <PageHead door="The case for the faith" doorHref={QUESTIONS_ROOM} title="Look up a claim" line="Each claim as its proponent makes it, with the page that answers it." width="var(--w-read)" />
      {data && pending && <ReviewLine width="var(--w-read)" />}

      <section className="qx-sec">
        <div className="qx-read">
          {failed ? (
            <LoadFailed what="The claims" onRetry={retry} backHref={QUESTIONS_ROOM} backLabel="All the areas" />
          ) : !data ? (
            <p role="status" style={{ fontFamily: "var(--B)", color: "var(--ink-muted)" }}>Opening the claims…</p>
          ) : all.length === 0 ? (
            <p style={{ fontFamily: "var(--B)", color: "var(--ink-muted)" }}>No claim is answered here yet.</p>
          ) : (
            <>
              <div className="lw-find" style={{ marginBottom: "var(--s-4)" }}>
                <label className="lw-find__label" htmlFor="qx-claims-find">Find a claim</label>
                <div className="lw-find__field">
                  <Search aria-hidden="true" size={20} strokeWidth={1.75} />
                  <input id="qx-claims-find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Try: Hume, miracles, slavery" autoComplete="off" />
                </div>
                <p role="status" style={{ margin: "10px 0 0", fontFamily: "var(--U)", fontSize: "14px", color: "var(--ink-muted)" }}>
                  {words.length === 0
                    ? `${all.length} claims, in ${areas.length} areas.`
                    : claims.length === 0
                      ? "No claim matches those words. Try a name, a book, or one plain word."
                      : `${claims.length} of ${all.length} claims match.`}
                </p>
                {words.length > 0 && (
                  <p style={{ margin: "4px 0 0" }}>
                    <button type="button" className="btn--text" style={{ minHeight: "44px" }} onClick={() => setFind("")}>
                      Show every claim
                    </button>
                  </p>
                )}
              </div>
            {areas.map((a) => (
              <section key={a.slug} aria-labelledby={`qx-claims-${a.slug}`} style={{ marginBottom: "var(--s-5)" }}>
                <h2 id={`qx-claims-${a.slug}`} className="qx-h2">{a.title}</h2>
                <ul className="qx-claims">
                  {claims.filter((c) => c.area === a.slug).map((c) => (
                    <li key={`${c.slug}-${c.claim}`}>
                      <q>{c.claim}</q>
                      <p className="qx-claims__who">
                        {c.proponent}, <cite>{c.work}</cite> ({c.year})
                      </p>
                      <Link href={pieceHref(c.area, c.slug)}>
                        {c.question} <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            </>
          )}
          <p>
            <Link href={QUESTIONS_ROOM} className="btn btn--quiet">All ten areas</Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
