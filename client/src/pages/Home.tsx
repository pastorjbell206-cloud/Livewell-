/**
 * Home: the front door, five sections (redesign Round 2, 2026-12-09; James,
 * 2026-12-07: "jumbled and wordy ... I like the video at the very top").
 *
 * 1. The welcome film first, on a black stage; then the need, the headline,
 *    Find, the three steps as black cards with a film still each, tonight's
 *    line (and Continue, when this device has something to pick up) and the
 *    choices of /start.
 * 2. One email field. Substack sends the essays. Nothing pops up.
 * 3. The three books, Blind Spots first.
 * 4. The Bible films, playing in place.
 * 5. The Academy: five levels, one road.
 * 6. A hard question, asked straight.
 * 7. Tonight at the table.
 *
 * Everything that used to follow (the eight doors, the Bible shelf, the
 * history strip, the latest writing and books, Find James) has its own page
 * and stays in the menu and the footer. The hero's markup and classes are
 * mirrored by the static hero scripts/prerender-heads.mjs writes into "/", so
 * the first paint is the real hero and React's mount moves nothing; each
 * interactive piece below is its own lazy chunk in a box that holds its
 * height (home.css). No photograph of James here; /about has it.
 */
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

import Layout from "@/components/Layout";
import { SEOMeta, getOrganizationSchema, getWebSiteSchema } from "@/components/SEOMeta";
import RoadPlate from "@/components/art/RoadPlate";
import PlateFrame from "@/components/art/PlateFrame";
import Plate from "@/components/art/Plate";
import { useNear } from "@/components/art/useNear";
import { ACADEMY_LINE } from "@/lib/academy";
import { HOME_HEADLINE, HOME_LINE, HOME_LINKED_HREF, HOME_LINKED_WORD, META_DESCRIPTION } from "@/lib/positioning";
import { followHash } from "@/lib/followHash";
import { channelUrl } from "@/lib/channels";
import { SUBSTACK_URL } from "@/lib/site";
import { SubstackSignupForm } from "@/components/SubstackSignupForm";
import HomeFind from "./home/HomeFind";
import TonightSlot, { readShellLines } from "./home/TonightSlot";
import { ROAD_CHIPS } from "./home/roadChips";
import HomeIntro from "./home/HomeIntro";
import HomeSteps from "./home/HomeSteps";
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

/* The things to touch, each its own chunk. */
const QuestionPicker = lazy(() => import("./home/QuestionPicker"));
const TonightTable = lazy(() => import("./home/TonightTable"));
const FilmReel = lazy(() => import("./preview/PreviewFilms"));
/* Your path (the road picked on /start): its own chunk, read after mount, so the first paint never waits on it. */
const PathCard = lazy(() => import("@/components/PathCard"));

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



/**
 * "Start where you are": the choices of /start as one quiet row of chips
 * (home/roadChips.ts). A road opens on /start; the doubter's and the pastor's
 * chips open their one page.
 */
function RoadChips() {
  return (
    <nav className="home-roads" aria-labelledby="home-roads-label">
      <p id="home-roads-label" className="home-roads__label">
        Start where you are
      </p>
      <ul className="home-roads__list">
        {ROAD_CHIPS.map((r) => (
          <li key={r.id}>
            <Link href={r.href} className="home-road" onClick={() => followHash(r.href)}>
              {r.chip}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}


function SectionHead({ eyebrow, title, link, id }: { eyebrow: string; title: string; link?: { href: string; label: string }; id: string }) {
  return (
    <div className="home-head">
      <div>
        <p className="home-eyebrow">{eyebrow}</p>
        <h2 id={id} className="home-h2">
          {title}
        </h2>
      </div>
      {link && (
        <Link href={link.href} className="home-tlink">
          {link.label} <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} />
        </Link>
      )}
    </div>
  );
}



export default function Home() {
  // "believe" in the headline opens the page that explains it.
  // A dash keeps to the word before it, so no line of the headline opens on one.
  const [headBefore, headAfter = ""] = HOME_HEADLINE.replace(/ \u2014/g, "\u00A0\u2014").split(HOME_LINKED_WORD);

  return (
    <Layout hideFooterSignup>
      <SEOMeta
        title="LiveWell: Know What You Believe, and Why | James Bell"
        description={META_DESCRIPTION}
        url="https://www.livewellbyjamesbell.co"
        type="website"
        structuredData={[getOrganizationSchema(), getWebSiteSchema()]}
      />

      {/* THE NEED, THE HEADLINE AND FIND; THE WELCOME FILM BESIDE THEM (UNDER THEM ON A PHONE)
          WITH PLATE I; THEN THE THREE STEPS, TONIGHT AND THE ROADS. In this order in the markup, so a
          phone and a keyboard meet them in it. Mirrored by the static hero in prerender-heads.mjs. */}
      <section className="home-hero">
        <div className="home-hero__inner">
          {/* The welcome film first (James, 2026-12-07: "when people open it, that's the first thing they see"). */}
          <div className="home-hero__side">
            <HomeIntro />
            <PlateFrame className="home-hero__art" ratio={null} number="Plate I" title="The road">
              <RoadPlate decorative />
            </PlateFrame>
          </div>
          {/* Words first (James, 2026-12-01). */}
          <div className="home-hero__words">
            {/* The need first, in the welcome film's opening words; then the three steps. */}
            <p className="welcome-label">Theology for everyday life</p>
            <p className="home-hero__line">{HOME_LINE}</p>
            <h1 className="home-hero__title">
              {headBefore}
              <Link href={HOME_LINKED_HREF}>{HOME_LINKED_WORD}</Link>
              {headAfter.split(". ").map((part, i, parts) => (
                <span key={i}>{i > 0 && " "}{part}{i < parts.length - 1 && "."}</span>
              ))}
            </h1>
            <HomeFind />
          </div>
          <div className="home-hero__more">
            {/* Know what you believe, understand why, learn to live it well: one room each. */}
            <HomeSteps />
            {/* Your path, when this device has picked a road on /start (components/PathCard). */}
            <Suspense fallback={null}>
              <PathCard />
            </Suspense>
            {/* Tonight's devotion, Continue, and the Advent line; empty when there is nothing to show. */}
            <Tonight />
            {/* The choices of /start, one chip each: five roads, and the doubter's and the pastor's page. */}
            <RoadChips />
          </div>
        </div>
      </section>

      {/* EMAIL: one field, directly under the hero. No popup, no timer. */}
      <section className="home-sec home-sec--warm home-signup" aria-labelledby="home-signup-title">
        <div className="home-wrap home-signup__inner">
          <div>
            <p className="home-eyebrow">By email</p>
            <h2 id="home-signup-title" className="home-h2">
              New essays, sent to you.
            </h2>
            <p className="home-p">
              Serious writing on what Christians believe, why it holds, and how to live it. Sent from Substack. Leave whenever you like.
            </p>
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

      {/* THE BOOKS: Blind Spots first, then the other two on the shelf. */}
      <HomeBooks />

      {/* THE FILMS: one group at a time, playing in place. */}
      <section className="home-sec home-sec--dark" aria-labelledby="home-films-title">
        <div className="home-wrap">
          <SectionHead id="home-films-title" eyebrow="Bible films" title="Press play on the whole story." link={{ href: "/study/films", label: "Every film" }} />
          <Piece name="reel">
            <FilmReel start="story" />
          </Piece>
        </div>
      </section>

      {/* THE ACADEMY: the road from first opening the Bible to explaining it (redesign, 2026-12-09). */}
      <section className="home-sec home-sec--stage" aria-labelledby="home-academy-title">
        <div className="home-wrap home-two">
          <PlateFrame className="home-two__art">
            <Plate name="lectern" />
          </PlateFrame>
          <div>
            <p className="home-eyebrow">The Academy</p>
            <h2 id="home-academy-title" className="home-h2">
              Five levels, one road.
            </h2>
            <p className="home-p">{ACADEMY_LINE}</p>
            <Link href="/academy" className="btn home-academy__go">
              Open the Academy
            </Link>
          </div>
        </div>
      </section>

      {/* A HARD QUESTION, ASKED STRAIGHT */}
      <section className="home-sec" aria-labelledby="home-ask-title">
        <div className="home-wrap home-two">
          <PlateFrame className="home-two__art">
            <Plate name="tomb" />
          </PlateFrame>
          <div>
            <p className="home-eyebrow">Hard questions</p>
            <h2 id="home-ask-title" className="home-h2">
              Ask it straight.
            </h2>
            <Piece name="ask">
              <QuestionPicker />
            </Piece>
          </div>
        </div>
      </section>

      {/* TONIGHT AT THE TABLE */}
      <section className="home-sec home-sec--warm" aria-labelledby="home-table-title">
        <div className="home-wrap home-two home-two--flip">
          <div>
            <p className="home-eyebrow">Tonight at the table</p>
            <Piece name="table">
              <TonightTable />
            </Piece>
          </div>
          <PlateFrame className="home-two__art">
            <Plate name="table" />
          </PlateFrame>
        </div>
      </section>

    </Layout>
  );
}
