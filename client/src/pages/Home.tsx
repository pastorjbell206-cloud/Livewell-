/**
 * Home: a first screen you can read in a few seconds, then the film, the
 * newest essay, the three shelf books, one review, and one email field.
 *
 * The hero is one headline, one sentence, and two actions, then four paths.
 * The welcome film follows and waits for a tap. Tonight's line still arrives
 * in its slot. The hero's markup is mirrored by scripts/prerender-heads.mjs.
 * No photograph of James here; /about has it.
 */
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";

import Layout from "@/components/Layout";
import { SEOMeta, getOrganizationSchema, getWebSiteSchema } from "@/components/SEOMeta";
import RoadPlate from "@/components/art/RoadPlate";
import PlateFrame from "@/components/art/PlateFrame";
import { useNear } from "@/components/art/useNear";
import { HOME_LETTER_LINE, HOME_ORIENT_LINE, HOME_ORIENT_TITLE, META_DESCRIPTION } from "@/lib/positioning";
import { BOOK_SHELF } from "@/lib/bookShelf";
import { SITE_URL } from "@/lib/site";
import { entryById } from "@/lib/siteCatalog";
import { channelUrl } from "@/lib/channels";
import { SUBSTACK_URL } from "@/lib/site";
import { SubstackSignupForm } from "@/components/SubstackSignupForm";
import HomeFind from "./home/HomeFind";
import TonightSlot, { readShellLines } from "./home/TonightSlot";
import HomeIntro from "./home/HomeIntro";
import HomeBooks from "./home/HomeBooks";
import "./home/home.css";

/*
 * The tonight line (pages/home/HomeTonight) reads the family year map with
 * its titles, the Advent calendar, and this device's progress for Continue:
 * about 45 kB that every route's entry script would otherwise carry. It loads
 * on its own, starting as this module runs on "/", into a slot under the three
 * steps (index.css, .home-tonight--slot) that holds the room the
 * line will take, so nothing moves when it arrives: the static shell writes
 * the line's words into its slot unseen, and this slot draws the same
 * (home/TonightSlot, read once here, before the app replaces the shell).
 */
const SHELL_LINES = typeof document === "undefined" ? undefined : readShellLines();
type TonightModule = typeof import("./home/HomeTonight");
let tonightModule: TonightModule | null = null;
let tonightLoading: Promise<TonightModule> | null = null;
function loadTonight(): Promise<TonightModule> {
  tonightLoading ??= import("./home/HomeTonight").then(
    (m) => (tonightModule = m),
    (e) => {
      tonightLoading = null;
      throw e;
    },
  );
  return tonightLoading;
}
if (typeof window !== "undefined" && window.location.pathname === "/") loadTonight().catch(() => {});

function Tonight() {
  const [loaded, setLoaded] = useState(tonightModule);
  useEffect(() => {
    if (loaded) return;
    let live = true;
    loadTonight().then(
      (m) => live && setLoaded(m),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [loaded]);
  if (!loaded) return <TonightSlot lines={SHELL_LINES} />;
  const HomeTonight = loaded.default;
  return <HomeTonight />;
}

const FeaturedEssay = lazy(() => import("./home/FeaturedEssay"));

/** A box that holds the piece's height (home.css) until the piece arrives. */
function Piece({ name, children }: { name: string; children: ReactNode }) {
  // Loaded as it nears the screen, so a first visit spends its first seconds on the first screen.
  const [ref, near] = useNear<HTMLDivElement>();
  return (
    <div ref={ref} className={`home-piece home-piece--${name}`}>
      {near && <Suspense fallback={null}>{children}</Suspense>}
    </div>
  );
}



const PATHS = [
  { href: "/study/bible", kicker: "Bible", title: "Study the Bible", line: "Notes beside every chapter.", cue: "Read" },
  { href: "/writing", kicker: "Essays", title: "Read Essays", line: "Long pieces on faith and ordinary life.", cue: "Read" },
  { href: "/studyguides", kicker: "Guides", title: "Shop Study Guides & Books", line: "Guides for a group, and the three books.", cue: "Open" },
  { href: "/resources", kicker: "Church", title: "Pastoral & Church Resources", line: "Pages a pastor can hand to a church.", cue: "Open" },
] as const;

function shelfSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Books by James C. Bell",
    itemListElement: BOOK_SHELF.map((book, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Book",
        name: book.title,
        description: book.sub,
        url: `${SITE_URL}${book.href}`,
        image: `${SITE_URL}${book.cover}`,
        author: { "@type": "Person", name: "James C. Bell", url: `${SITE_URL}/about` },
        publisher: { "@type": "Organization", name: "LiveWell Publishing & Media", url: SITE_URL },
      },
    })),
  };
}

const REVIEW = entryById("review.wolfe-christian-nationalism");

export default function Home() {
  return (
    <Layout hideFooterSignup>
      <SEOMeta
        title="LiveWell: Know What You Believe, and Why | James Bell"
        description={META_DESCRIPTION}
        url="https://readlivewell.com"
        type="website"
        structuredData={[getOrganizationSchema(), getWebSiteSchema(), shelfSchema()]}
      />

      {/* First screen: one headline, one sentence, two actions. The film follows. Mirror this in prerender-heads.mjs. */}
      <section className="home-hero">
        <div className="home-hero__inner home-orient">
          <h1 className="home-hero__title">{HOME_ORIENT_TITLE}</h1>
          <p className="home-hero__line">{HOME_ORIENT_LINE}</p>
          <div className="home-orient__actions">
            <Link href="/explore" className="btn">Start Exploring</Link>
            <Link href="/studyguides" className="btn btn--quiet">Browse Study Guides</Link>
          </div>
          <ul className="home-paths">
            {PATHS.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="home-path">
                  <span className="home-path__k">{p.kicker}</span>
                  <span className="home-path__t">{p.title}</span>
                  <span className="home-path__l">{p.line}</span>
                  <span className="home-path__c">{p.cue}</span>
                </Link>
              </li>
            ))}
          </ul>
          <HomeFind />
          <Tonight />
        </div>
      </section>

      <section className="home-sec home-sec--dark" aria-labelledby="home-film-title">
        <div className="home-wrap home-filmband">
          <div>
            <p className="home-eyebrow">A short film</p>
            <h2 id="home-film-title" className="home-h2">The welcome film.</h2>
            <p className="home-p">Two minutes on why this place exists. It waits until you press play.</p>
          </div>
          <HomeIntro>
            <PlateFrame className="home-hero__art" ratio={null} number="Plate I" title="The road">
              <RoadPlate decorative />
            </PlateFrame>
          </HomeIntro>
        </div>
      </section>

      <section className="home-sec" aria-labelledby="home-latest-title">
        <div className="home-wrap">
          <p className="home-eyebrow">Writing</p>
          <h2 id="home-latest-title" className="home-h2">The latest essay.</h2>
          <Piece name="essay">
            <FeaturedEssay />
          </Piece>
        </div>
      </section>

      <HomeBooks />

      {REVIEW && (
        <section className="home-sec home-sec--warm" aria-labelledby="home-review-title">
          <div className="home-wrap">
            <p className="home-eyebrow">Review</p>
            <h2 id="home-review-title" className="home-h2">{REVIEW.name}</h2>
            <p className="home-p">{REVIEW.line}</p>
            <Link href={REVIEW.href} className="btn btn--quiet">Read the review</Link>
          </div>
        </section>
      )}

      <section className="home-sec home-sec--warm home-signup" aria-labelledby="home-signup-title">
        <div className="home-wrap home-signup__inner">
          <div>
            <p className="home-eyebrow">By email</p>
            <h2 id="home-signup-title" className="home-h2">The weekly letter.</h2>
            <p className="home-p">{HOME_LETTER_LINE}</p>
          </div>
          <div>
            <SubstackSignupForm source="home" />
            <p className="home-signup__note">
              Substack will email you a link to confirm.{" "}
              <a href={channelUrl("substack") ?? SUBSTACK_URL} target="_blank" rel="noopener noreferrer">
                Read on Substack first
              </a>
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
