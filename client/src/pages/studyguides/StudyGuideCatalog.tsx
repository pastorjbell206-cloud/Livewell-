/**
 * /study-guides and /studyguides: the bookstore for study guides and pastor
 * resources (111 titles and 3 bundles). Twelve at a time, by search, audience
 * and topic. A cover opens the title in a dialog: what it is, its own page
 * where it has one, and what each choice costs, on the button that buys it.
 * Checkout is shared/storefrontCheckout.ts.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { X } from "lucide-react";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { CheckoutButtons, StagedCheckoutDialog, useStagedCheckout } from "@/components/storefront/StagedCheckout";
import { SITE_URL } from "@/lib/site";
import { REFUND_HREF, REFUND_LINE } from "@/lib/refunds";
import {
  STOREFRONT_BUNDLES,
  STOREFRONT_ITEMS,
  STOREFRONT_TOPICS,
  usd,
  type StorefrontAudience,
  type StorefrontItem,
} from "@/lib/storefrontCatalog";
import { storefrontPriceId, type StorefrontTier } from "@shared/storefrontCheckout";
import { TONES } from "@/components/nav/navPictures";
import "@/components/storefront/storefront.css";

type AudienceFilter = "all" | StorefrontAudience;

function matches(item: StorefrontItem, q: string): boolean {
  if (!q) return true;
  const hay = `${item.title} ${item.summary} ${item.topic} ${item.scope}`.toLowerCase();
  return hay.includes(q);
}

/** One thing on the shelf: a title, or a bundle of them. */
interface Goods {
  id: string;
  slug: string;
  name: string;
  sub: string;
  about: string;
  scope: string;
  cover: string;
  individual: number;
  church: number | null;
  /** The guide's own page, where it has one. */
  page: string | null;
}

const PAGE = 12;
/** The first shelf: three guides most groups can begin with. */
const FIRST = ["believe", "anxiety", "waiting-for-the-light"];

/** "Anxiety: A Bible Study on Worry" is a name and the line under it. */
function nameAndLine(title: string): [string, string] {
  const at = title.indexOf(": ");
  return at > 0 ? [title.slice(0, at), title.slice(at + 2)] : [title, ""];
}
const churchPrice = (slug: string, usdPrice: number) => (storefrontPriceId(slug, "church") ? usdPrice : null);

function fromItem(item: StorefrontItem): Goods {
  const [name, line] = nameAndLine(item.title);
  return {
    id: item.id,
    slug: item.slug,
    name,
    sub: line || item.summary,
    about: line ? item.summary : "",
    scope: `${item.scope}. ${item.topic}.`,
    cover: item.cover,
    individual: item.recommendedPriceUsd,
    church: churchPrice(item.slug, item.churchLicensePriceUsd),
    page: item.category === "LiveWell 5-Session Study Guide" ? `/studyguides/${item.slug}` : null,
  };
}

function Shelf({ goods, onOpen, big, first = 0 }: { goods: Goods[]; onOpen: (g: Goods) => void; big?: boolean; first?: number }) {
  return (
    <ul className={big ? "sf-shelf sf-shelf--big" : "sf-shelf"}>
      {goods.map((g, i) => (
        <li key={g.id}>
          <article id={g.id}>
            <button type="button" className="sf-good" aria-haspopup="dialog" onClick={() => onOpen(g)}>
              <span className={`sf-stand lw-ground lw-ground--${TONES[(i + first) % TONES.length]}`}>
                <img className="sf-cover" src={g.cover} alt="" width={600} height={800} loading={big ? undefined : "lazy"} />
              </span>
              <span className="sf-good__name">{g.name}</span>
              <span className="sf-good__sub">{g.sub}</span>
              <span className="sf-good__price">{usd(g.individual)}</span>
            </button>
          </article>
        </li>
      ))}
    </ul>
  );
}

/** The title that was opened, with what each choice costs. */
function Opened({ goods, onClose, onBuy }: { goods: Goods; onClose: () => void; onBuy: (tier: StorefrontTier) => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = box.current;
    if (!d || d.open) return;
    if (typeof d.showModal === "function") d.showModal();
    else d.setAttribute("open", "");
  }, []);
  return (
    <dialog
      ref={box}
      className="sf-item"
      aria-labelledby="sf-item-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) box.current?.close?.();
      }}
    >
      <div className="sf-item__in">
        <span className="sf-stand lw-ground lw-ground--clay">
          <img className="sf-cover" src={goods.cover} alt="" width={600} height={800} />
        </span>
        <div className="sf-item__words">
          <h2 id="sf-item-title">{goods.name}</h2>
          <p className="sf-sub">{goods.sub}</p>
          {goods.about && <p>{goods.about}</p>}
          <p className="sf-meta">{goods.scope}</p>
          <CheckoutButtons individual={goods.individual} church={goods.church} onBuy={onBuy} />
          <p className="sf-refund">
            {REFUND_LINE} <Link href={REFUND_HREF}>How it works</Link>
          </p>
          {goods.page && (
            <Link href={goods.page} className="sf-item__page">
              See what is in this guide
            </Link>
          )}
        </div>
        <button type="button" className="sf-item__close" aria-label="Close" onClick={() => (box.current?.close ? box.current.close() : onClose())}>
          <X size={22} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}

/** "Buy the PDF" on a guide's own page opens that guide here (?guide=<slug>). */
function askedFor(): Goods | null {
  const slug = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("guide");
  const item = slug ? STOREFRONT_ITEMS.find((i) => i.slug === slug && storefrontPriceId(i.slug, "individual")) : undefined;
  return item ? fromItem(item) : null;
}

export default function StudyGuideCatalog() {
  const checkout = useStagedCheckout();
  const sessionId = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("session_id") : null;
  const [audience, setAudience] = useState<AudienceFilter>("all");
  const [topic, setTopic] = useState("all");
  const [query, setQuery] = useState("");
  const [count, setCount] = useState(PAGE);
  const [opened, setOpened] = useState<Goods | null>(askedFor);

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

  const bundles: Goods[] = pricedBundles.map((b) => ({
    id: b.slug,
    slug: b.slug,
    name: b.title.replace(/ \(.*\)$/, ""),
    sub: b.line,
    about: "",
    scope: `${/\((.*)\)$/.exec(b.title)?.[1] ?? "Bundle"}.`,
    cover: b.cover,
    individual: b.recommendedPriceUsd,
    church: churchPrice(b.slug, b.churchLicensePriceUsd),
    page: null,
  }));
  const starters = FIRST.map((slug) => pricedItems.find((i) => i.slug === slug)).filter((i): i is StorefrontItem => !!i).map(fromItem);
  const seen = shown.slice(0, count);

  function buy(goods: Goods, tier: StorefrontTier) {
    setOpened(null);
    checkout.buy({ slug: goods.slug, title: goods.name, tier, individual: goods.individual, church: goods.church });
  }

  return (
    <Layout>
      <SEOMeta
        title="Downloadable Study Guides and Pastor Resources"
        description="Downloadable study guides and pastor resources from LiveWell Publishing. Print one, gather a few people, and lead it."
        url={`${SITE_URL}/studyguides`}
      />

      <PageHead
        door="LiveWell Publishing"
        doorHref="/"
        title="Study guides and pastor resources"
        line="PDFs by James Bell for readers, groups and pastors. Print one, gather a few people, and lead it."
        plate="table"
        className="pg-head--big"
        action={
          <a className="btn" href="#every-guide">
            Browse {pricedItems.length} titles
          </a>
        }
      >
        {sessionId ? (
          <p className="pg-head__lede" role="status">
            Thank you. Your file is ready.{" "}
            <a className="btn" href={`/api/storefront/pdf?session_id=${encodeURIComponent(sessionId)}`}>
              Download your PDF
            </a>
          </p>
        ) : null}
      </PageHead>

      <section className="sf-sec" aria-label="Downloadable resources">
        <div className="sf-wrap">
          <p className="sf-refund">
            {REFUND_LINE} <Link href={REFUND_HREF}>Read the refund policy</Link>
          </p>
          <h2 className="sf-h2">Good places to start</h2>
          <Shelf goods={starters} onOpen={setOpened} big />

          <h2 className="sf-h2">Three libraries</h2>
          <div data-bundle-count={bundles.length}>
            <Shelf goods={bundles} onOpen={setOpened} big first={1} />
          </div>

          <h2 className="sf-h2" id="every-guide">Every guide and resource</h2>
          <div className="sf-tools">
            <div className="sf-tabs" role="group" aria-label="Audience">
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
                    setCount(PAGE);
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
                onChange={(e) => {
                  setTopic(e.target.value);
                  setCount(PAGE);
                }}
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
                placeholder="Search: grief, elders, marriage"
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCount(PAGE);
                }}
              />
            </div>
          </div>

          <p className="sf-count" role="status" data-storefront-count={pricedItems.length} data-shown={shown.length}>
            {shown.length} {shown.length === 1 ? "resource" : "resources"}
          </p>

          {shown.length === 0 ? (
            <p className="sf-lead">Nothing matches. Try another word, or show all resources.</p>
          ) : (
            <Shelf goods={seen.map(fromItem)} onOpen={setOpened} />
          )}
          {count < shown.length && (
            <p className="sf-moreline">
              <button type="button" className="btn" onClick={() => setCount(count + PAGE)}>
                Show {Math.min(PAGE, shown.length - count)} more
              </button>
            </p>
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
      {opened && <Opened goods={opened} onClose={() => setOpened(null)} onBuy={(tier) => buy(opened, tier)} />}
      <StagedCheckoutDialog target={checkout.target} onClose={checkout.close} />
    </Layout>
  );
}
