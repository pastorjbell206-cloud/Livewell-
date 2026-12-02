/**
 * How-To article reader (/how-tos/:slug). Loads a single static how-to guide
 * from client/public/howtos/a/<slug>.json and renders its Markdown body with
 * the shared Markdown renderer the article pages use.
 */
import Layout from "@/components/Layout";
import MoreOnThis from "@/components/MoreOnThis";
import { SEOMeta } from "@/components/SEOMeta";
import { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { Markdown } from "@/components/Markdown";
import { CrisisBlock } from "@/components/CrisisBlock";
import Place from "@/components/art/Place";
import { LoadFailed } from "@/components/LoadFailed";
import PageEndNav from "@/components/PageEndNav";
import { fetchJson } from "@/lib/fetch-json";
import { SENSITIVE_HOWTOS } from "@/lib/needs";

const wrap = { maxWidth: "720px", margin: "0 auto" } as const;

interface Article { slug: string; title: string; excerpt: string; topic: string; readTime: string; body: string }

const TOPIC_LABEL: Record<string, string> = {
  "spiritual-formation": "The Inner Life", marriage: "Marriage", parenting: "Parenting",
  relationships: "Relationships", family: "The Home", work: "Work & Money",
  suffering: "Hard Seasons", "the-body": "The Body", "the-life-in-the-world": "Life in the World",
  discipleship: "Following Jesus", evangelism: "Sharing Your Faith",
};

export default function HowToArticle() {
  const [, params] = useRoute("/how-tos/:slug");
  const slug = params?.slug;
  // The fetch result is tagged with the slug it answered; article/missing are
  // derived per render, so navigating to a new slug resets the view without a
  // synchronous setState in the effect.
  const [result, setResult] = useState<{ slug: string; article: Article | null } | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!slug) return;
    let live = true;
    fetchJson<Article>(`/howtos/a/${slug}.json`)
      .then((d) => { if (live) setResult({ slug, article: d || null }); })
      .catch(() => { if (live) setResult({ slug, article: null }); });
    return () => { live = false; };
  }, [slug, nonce]);

  const article = result && result.slug === slug ? result.article : null;
  const missing = !!result && result.slug === slug && result.article === null;

  return (
    <Layout>
      {article && (
        <SEOMeta
          title={`${article.title} | How-To Guides`}
          description={article.excerpt}
          url={`https://www.livewellbyjamesbell.co/how-tos/${article.slug}`}
          type="article"
        />
      )}

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4) var(--s-7)" }}>
        <div style={wrap}>
          <Place path={`/how-tos/${slug ?? ""}`} />

          {!result && <div style={{ minHeight: "60vh" }} data-lw-loading aria-busy="true" />}
          {missing && <LoadFailed what="This guide" onRetry={() => setNonce((n) => n + 1)} backHref="/how-tos" backLabel="All how-to guides" />}

          {article && (
            <article>
              <div style={{ fontFamily: "var(--U)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.07em", color: "var(--mustard-text)", margin: "var(--s-4) 0 12px" }}>
                {(TOPIC_LABEL[article.topic] || article.topic).toUpperCase()} · {/^\d+$/.test(String(article.readTime).trim()) ? `${String(article.readTime).trim()} min read` : article.readTime}
              </div>
              <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(30px, 4.6vw, 46px)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--ink)", marginBottom: "var(--s-3)" }}>
                {article.title}
              </h1>
              <div style={{ width: "44px", height: "2px", background: "var(--mustard)", marginBottom: "var(--s-4)" }} />
              <div className="prose" style={{ fontFamily: "var(--font-reading)", fontSize: "var(--fs-read)", lineHeight: "var(--lh-read)", color: "var(--ink)" }}>
                <Markdown>{article.body.replace(/^\s*#{1,6}\s+.*\r?\n+/, "")}</Markdown>
              </div>
              {/* Guides on heavy subjects end with the way to reach a person now (data/sensitive-pages.json). */}
              {SENSITIVE_HOWTOS[article.slug] && <CrisisBlock variant="compact" topics={["suicide", ...SENSITIVE_HOWTOS[article.slug]]} />}

              <div className="no-print" style={{ marginTop: "var(--s-5)", borderTop: "1px solid var(--border)", paddingTop: "var(--s-3)", display: "flex", gap: "4px var(--s-4)", flexWrap: "wrap" }}>
                <Link href={`/how-tos?topic=${article.topic}`} className="btn--text">More on {TOPIC_LABEL[article.topic] || article.topic}</Link>
                <Link href="/tools/wisdom-finder" className="btn--text">Wisdom Finder</Link>
              </div>
            </article>
          )}
        </div>
      </section>
      {article && slug && <MoreOnThis href={`/how-tos/${slug}`} />}
      {article && <PageEndNav back={{ href: "/how-tos" }} />}
    </Layout>
  );
}
