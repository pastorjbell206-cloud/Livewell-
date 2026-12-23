/**
 * /study-guides and /studyguides: the downloadable catalog.
 * 111 resources and 3 bundles. Checkout is staged (shared/storefrontCheckout.ts).
 */
import { useMemo, useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { CheckoutButtons, StagedCheckoutDialog, useStagedCheckout } from "@/components/storefront/StagedCheckout";
import { SITE_URL } from "@/lib/site";
import {
  STOREFRONT_BUNDLES,
  STOREFRONT_ITEMS,
  STOREFRONT_TOPICS,
  audienceLabel,
  priceLine,
  type StorefrontAudience,
  type StorefrontItem,
} from "@/lib/storefrontCatalog";
import { storefrontPriceId, type StorefrontTier } from "@shared/storefrontCheckout";
import "@/components/storefront/storefront.css";

type AudienceFilter = "all" | StorefrontAudience;

function matches(item: StorefrontItem, q: string): boolean {
  if (!q) return true;
  const hay = `${item.title} ${item.summary} ${item.category} ${item.topic} ${item.scope} ${item.publisher}`.toLowerCase();
  return hay.includes(q);
}

export default function StudyGuideCatalog() {
  const checkout = useStagedCheckout();
  const sessionId = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("session_id") : null;
  const [audience, setAudience] = useState<AudienceFilter>("all");
  const [topic, setTopic] = useState("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const pricedItems = useMemo(
    () => STOREFRONT_ITEMS.filter((item) => storefrontPriceId(item.slug, "individual")),
    [],
  );
  const pricedBundles = useMemo(
    () => STOREFRONT_BUNDLES.filter((bundle) => storefrontPriceId(bundle.slug, "individual")),
    [],
  );
  const audienceItems = useMemo(
    () => (audience === "all" ? pricedItems : pricedItems.filter((item) => item.audience === audience)),
    [audience, pricedItems],
  );
  const topics = useMemo(() => {
    const have = new Set(audienceItems.map((item) => item.topic));
    return STOREFRONT_TOPICS.filter((name) => have.has(name));
  }, [audienceItems]);
  const shown = useMemo(() => {
    const inTopic = topic === "all" || !topics.includes(topic) ? audienceItems : audienceItems.filter((item) => item.topic === topic);
    return q ? inTopic.filter((item) => matches(item, q)) : inTopic;
  }, [audienceItems, topic, topics, q]);

  function buy(
    item: { slug: string; title: string; recommendedPriceUsd: number; churchLicensePriceUsd: number },
    tier: StorefrontTier,
  ) {
    checkout.buy({
      slug: item.slug,
      title: item.title,
      tier,
      individual: item.recommendedPriceUsd,
      church: storefrontPriceId(item.slug, "church") ? item.churchLicensePriceUsd : null,
    });
  }

  return (
    <Layout>
      <SEOMeta
        title="Downloadable Study Guides and Pastor Resources"
        description="Downloadable study guides and pastor resources from LiveWell Publishing. Individual and church prices are staged for review."
        url={`${SITE_URL}/studyguides`}
      />

      <PageHead
        door="LiveWell Publishing"
        doorHref="/"
        title="Study guides and pastor resources"
        line="James Bell"
        plate="table"
      >
        <p className="pg-head__lede">Paid PDFs for readers, groups, and pastors.</p>
        {sessionId ? (
          <p className="pg-head__lede">
            <a className="btn" href={`/api/storefront/pdf?session_id=${encodeURIComponent(sessionId)}`}>
              Download your PDF
            </a>
          </p>
        ) : null}
      </PageHead>

      <section className="sf-sec" aria-label="Downloadable resources">
        <div className="sf-wrap">
          <p className="sf-kicker">Featured bundles</p>
          <h2 className="sf-h2">Three libraries</h2>
          <ul className="sf-grid sf-grid--flagship" data-bundle-count={pricedBundles.length}>
            {pricedBundles.map((bundle) => (
              <li key={bundle.slug}>
                <article className="sf-card sf-card--flagship" id={bundle.slug}>
                  <img className="sf-cover" src={bundle.cover} alt="" width={600} height={800} />
                  <p className="sf-badge">Bundle</p>
                  <h3 className="sf-title">{bundle.title}</h3>
                  <p className="sf-summary">{bundle.line}</p>
                  <p className="sf-price">{priceLine(bundle.recommendedPriceUsd, storefrontPriceId(bundle.slug, "church") ? bundle.churchLicensePriceUsd : null)}</p>
                  <CheckoutButtons church={Boolean(storefrontPriceId(bundle.slug, "church"))} onBuy={(tier) => buy(bundle, tier)} />
                </article>
              </li>
            ))}
          </ul>

          <h2 className="sf-h2">All resources</h2>
          <div className="sf-tools">
            <div className="sf-tabs" role="tablist" aria-label="Audience">
              {(
                [
                  ["all", "All resources"],
                  ["everyday", "Everyday readers"],
                  ["pastors", "Pastors and church leaders"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="sf-tab"
                  aria-pressed={audience === id}
                  onClick={() => {
                    setAudience(id);
                    setTopic("all");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="sf-find">
              <label className="sr-only" htmlFor="sf-topic">
                Topic
              </label>
              <select
                id="sf-topic"
                className="sf-select"
                value={topics.includes(topic) ? topic : "all"}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="all">All topics</option>
                {topics.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <label className="sr-only" htmlFor="sf-search">
                Search resources
              </label>
              <input
                id="sf-search"
                className="sf-search"
                type="search"
                value={query}
                placeholder="Search titles"
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <p className="sf-count" data-storefront-count={pricedItems.length} data-shown={shown.length}>
            {shown.length} {shown.length === 1 ? "resource" : "resources"}
          </p>

          {shown.length === 0 ? (
            <p className="sf-lead">Nothing matches. Try another word, or show all resources.</p>
          ) : (
            <ul className="sf-grid">
              {shown.map((item) => (
                <li key={item.id}>
                  <article className="sf-card" id={item.id} data-audience={item.audience}>
                    <img className="sf-cover" src={item.cover} alt="" width={600} height={800} loading="lazy" />
                    <p className="sf-badge">{audienceLabel(item.audience)}</p>
                    <h3 className="sf-title">{item.title}</h3>
                    <p className="sf-summary">{item.summary}</p>
                    <p className="sf-meta">
                      {item.scope}. {item.topic}.
                    </p>
                    <p className="sf-price">{priceLine(item.recommendedPriceUsd, storefrontPriceId(item.slug, "church") ? item.churchLicensePriceUsd : null)}</p>
                    <CheckoutButtons church={Boolean(storefrontPriceId(item.slug, "church"))} onBuy={(tier) => buy(item, tier)} />
                  </article>
                </li>
              ))}
            </ul>
          )}

          <div className="sf-links">
            <Link href="/books" className="btn--text">
              Books by James Bell
            </Link>
            <Link href="/books/reviews" className="btn--text">
              Theological book reviews
            </Link>
          </div>
        </div>
      </section>
      <StagedCheckoutDialog target={checkout.target} onClose={checkout.close} />
    </Layout>
  );
}
