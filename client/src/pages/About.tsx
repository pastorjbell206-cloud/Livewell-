/**
 * /about: James as the ministry.
 *
 * Every sentence a reader sees here was already on this page in James's own
 * words (or, for the outside channels, in lib/channels.ts); this page only
 * reorders them around the person: who he is, his story, why the work exists,
 * the church and the networks, how the writing works, and how to reach him.
 * It also absorbs /connect, so the outside channels live here now.
 *
 * Standing rule (docs/work/NOTES.md): this page states no title and no book
 * count until James gives one set of facts. The "16 years" line was dropped
 * on 2026-12-16 with the voice pass. The Pastors Connection Network is kept
 * off this site at his word of the same day, so the paragraph about it and
 * its link are gone; git history holds his words if he wants them back.
 */
import type { ReactNode } from "react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { Figure } from "@/components/Figure";
import { HubGroup, HubStyles, type HubLink } from "@/components/HubGroup";
import WorksRow from "@/components/WorksRow";
import { SITE_URL, ogImageUrl } from "@/lib/site";
import { SAME_AS, liveChannels } from "@/lib/channels";
import { PORTRAIT_URL } from "@/lib/positioning";
import { isPublicEssay, shelfEntry } from "@/lib/shelf";

const gutter = "var(--gutter)";
const wrap = { maxWidth: "var(--w-default)", margin: "0 auto" } as const;

/** The long form of James's story, once it is on the essay shelf. */
const STORY_ESSAY = "the-atheist-in-the-pulpit";

const REACH: HubLink[] = [
  { label: "Speaking", href: "/speaking", note: "Conferences, retreats, revivals, and pulpit supply, with a form to ask about a date." },
  { label: "Contact", href: "/contact", note: "A direct line to James, for anything else." },
  { label: "Subscribe on Substack", href: "/subscribe", note: "New essays by email. The sign-up starts here and finishes on Substack." },
  { label: "Find James", href: "/connect", note: "Everything James does, on one page: ENDS, Substack, Facebook, books, speaking, and contact." },
];

/** The channels in lib/channels.ts that live at their own address. */
const ELSEWHERE: HubLink[] = liveChannels().map((c) => ({ label: c.label, href: c.url, note: c.blurb, external: true }));

function Band({
  tone,
  title,
  id,
  children,
}: {
  tone: "bone" | "warm" | "dark";
  title: string;
  id: string;
  children: ReactNode;
}) {
  const bg = tone === "dark" ? "var(--charcoal)" : tone === "warm" ? "var(--bone-warm)" : "var(--bone)";
  return (
    <section
      aria-labelledby={id}
      className={tone === "dark" ? "about-band about-band--dark" : "about-band"}
      style={{ background: bg, padding: `var(--s-6) ${gutter}` }}
    >
      <div style={wrap} className="about-band__grid">
        <h2 id={id} className="about-band__title">
          {title}
        </h2>
        <div className="about-prose">{children}</div>
      </div>
    </section>
  );
}

export default function About() {
  const storyOnShelf = isPublicEssay(STORY_ESSAY);
  const storyTitle = shelfEntry(STORY_ESSAY)?.title;

  return (
    <Layout>
      <SEOMeta
        title="About James Bell: Pastor, Writer | LiveWell"
        description="Who James Bell is and why he writes: his story in his own words, the church he pastors, and how to reach him."
        image={ogImageUrl("About James Bell", "LiveWell")}
        type="website"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: "James Bell",
          url: `${SITE_URL}/about`,
          jobTitle: "Pastor and writer",
          description: "James Bell is a pastor and a writer.",
          sameAs: SAME_AS,
        }}
      />
      <HubStyles />

      {/* WHO HE IS: the portrait, the name, and why the work exists. */}
      <PageHead
        door="About"
        title="James Bell"
        className="about-head"
        art={<Figure src={PORTRAIT_URL} alt="James Bell" aspect="4 / 5" priority rounded={false} bordered={false} />}
        action={
          <p className="about-hero__links">
            <Link href="/speaking">Invite James to speak</Link>
            <Link href="/contact">Write to James</Link>
            <Link href="/subscribe">Subscribe on Substack</Link>
          </p>
        }
      >
        <p className="about-roles">
          Pastor and writer
          <br />
          Founder of{" "}
          <a href="https://endsinitiative.org" target="_blank" rel="noopener noreferrer" className="about-roles__ends">
            ENDS<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
        <p className="about-why">
          LiveWell exists to help people understand what Christians believe, why we believe it, and how to live it well. That's where the name comes from.
        </p>
      </PageHead>

      {/* EVERYTHING HE DOES: the same list /connect draws as cards, as one row. */}
      <section className="about-works" style={{ background: "var(--bone)", padding: `0 ${gutter} var(--s-5)` }}>
        <div style={wrap}>
          <WorksRow id="about-works" />
        </div>
      </section>

      {/*
        MY STORY IN MY OWN WORDS. Only James writes it; never generate it.
        These are the paragraphs he already wrote for this page, with the
        sentence he asked removed on 2026-12-11. When the long version, the
        essay "the-atheist-in-the-pulpit", is on the shelf (status "live" in
        client/src/lib/shelf.json, or a rewrite in client/public/essays/),
        the link below appears on its own.
      */}
      <Band tone="bone" title="Who I am" id="about-story">
        <p>I grew up without a father and without God.</p>
        <p>
          I'm a Baptist pastor. I have five sons, and I've spent years working with people who are hurting, searching, and trying to rebuild their lives. I'm not writing from a distance. I'm writing from inside the church, after years of walking with people through doubt, grief, marriage, parenting, and the slow work of faith.
        </p>
        <p>
          I write as a father who knows what it means to grow up without one, and as a pastor who has sat with people when the answers they were given stopped being enough.
        </p>
        {storyOnShelf && storyTitle && (
          <p>
            <Link href={`/writing/${STORY_ESSAY}`} className="about-more">
              Read the long version: {storyTitle}
            </Link>
          </p>
        )}
      </Band>

      <Band tone="warm" title="What this work is about" id="about-heart">
        <p>
          LiveWell exists because I kept meeting the same person in different circumstances. Someone whose faith was real, but whose questions had outgrown the answers they were given. Someone whose marriage was harder than the advice they had heard. Someone who loved the church and was tired of watching it get used. Someone who wanted to believe, and needed more than slogans.
        </p>
        <p>
          The work here is an attempt to connect the depth of Christian theology to the weight of ordinary life. Not theory for its own sake. Not advice detached from Scripture. The aim is to help people see what the Christian faith actually says, why it has endured, and what it asks of a real life.
        </p>
        <p>
          I write for skeptics who are willing to think carefully, for Christians who are carrying questions the church often rushes past, and for pastors who need material they can trust with their people. I also write for parents, husbands, wives, and anyone trying to live faithfully when life is not simple.
        </p>
      </Band>

      <Band tone="dark" title="What I believe" id="about-church">
        <p>I am a Christian. I believe the Bible is true, that Jesus Christ is Lord, and that the gospel is the power of God for salvation.</p>
        <p>
          I believe the historic Christian faith is deeper than our politics, older than our culture, and wiser than our assumptions. I believe it is also more demanding, and more beautiful, than most of us were told.
        </p>
        <p>
          I don't believe Christianity needs to be made smaller to survive a skeptical age. I believe it needs to be told truthfully. That means naming the church's failures without abandoning the faith. It means refusing political captivity, sentimental religion, and the habit of using God to bless whatever we already wanted.
        </p>
        <p>
          I founded{" "}
          <a href="https://endsinitiative.org" target="_blank" rel="noopener noreferrer">
            ENDS<span className="sr-only"> (opens in a new tab)</span>
          </a>
          , the Ends of the Earth Initiative, to train and send local pastors. The work of the church doesn't belong to one country, one personality, or one platform. It belongs to Christ, and it moves through ordinary churches and faithful shepherds.
        </p>
      </Band>

      <Band tone="bone" title="How the writing works" id="about-writing">
        <p>
          The essays, books, Bible tools, church history, and family resources on this site come out of the same conviction: people need more than fragments. They need context, Scripture, history, and a voice that will tell them the truth without talking down to them.
        </p>
        <p>
          Some of what I write is for people who are new to the faith. Some of it is for people who have been in church their whole lives and are realizing how much they were never taught. All of it is meant to be read slowly.
        </p>
        <p>
          If you are new here, start with the Bible, the questions, or the essays. If you are a pastor, use whatever serves your people. If you are skeptical, read the argument and test it.
        </p>
      </Band>

      {/* HOW TO REACH HIM, and the work that lives at its own address. */}
      <section style={{ background: "var(--bone-warm)", padding: `var(--s-2) ${gutter}` }}>
        <div style={wrap}>
          <HubGroup id="reach" title="Reach James" links={REACH}>
            Ask him to speak, write to him, or get his essays by email through Substack.
          </HubGroup>
          <HubGroup id="elsewhere" title="Everywhere James is" links={ELSEWHERE}>
            The essays and books live here. ENDS and the daily notes live elsewhere.
            It's the same person in each place.
          </HubGroup>
        </div>
      </section>

      {/* CLOSING */}
      <section style={{ background: "var(--charcoal)", padding: `var(--s-6) ${gutter}` }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <p style={{ fontFamily: "var(--F)", fontSize: "clamp(20px, 2vw, 24px)", lineHeight: 1.55, color: "var(--charcoal-fg)", margin: "0 0 var(--s-4)" }}>
            Christianity is deeper than our politics, older than our culture, and wiser than our assumptions. It is also more demanding, and more beautiful, than most of us were told.
          </p>
          <Link href="/writing" className="about-more about-more--dark">
            Read the essays
          </Link>
        </div>
      </section>

      <style>{ABOUT_CSS}</style>
    </Layout>
  );
}

const ABOUT_CSS = `
.about-hero__links{display:flex;flex-wrap:wrap;gap:0 28px;margin:0;font-family:var(--U);font-size:15px}
.about-hero__links a{display:inline-flex;align-items:center;min-height:44px;color:var(--ink);text-decoration:underline;text-decoration-color:var(--mustard);text-decoration-thickness:1px;text-underline-offset:5px;background-image:none}
.about-roles{font-family:var(--U);font-size:14px;line-height:1.7;color:var(--ink-muted);margin:14px 0 0}
.about-roles__ends{color:var(--ink);text-decoration:underline;text-decoration-color:var(--mustard);text-underline-offset:3px;background-image:none}
.about-why{font-family:var(--F);font-size:clamp(21px,2vw,26px);font-weight:400;line-height:1.4;color:var(--ink);max-width:40ch;margin:var(--s-3) 0 0}
.about-head .pg-head__art .lw-frame__in{aspect-ratio:4 / 5}
.about-band__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.9fr);gap:var(--s-3) var(--s-5);align-items:start}
.about-band__title{font-family:var(--F);font-weight:400;font-size:clamp(30px,3.4vw,42px);line-height:1.1;letter-spacing:-0.01em;color:var(--ink);margin:0;max-width:14ch}
.about-band--dark .about-band__title{color:var(--charcoal-fg)}
.about-prose{max-width:68ch}
.about-prose p{font-family:var(--B);font-size:17px;line-height:1.7;color:var(--ink);margin:0 0 var(--s-3)}
.about-prose p:last-child{margin-bottom:0}
.about-band--dark .about-prose p{color:var(--charcoal-fg-muted)}
.about-prose a{color:inherit;text-decoration:underline;text-decoration-color:var(--mustard);text-underline-offset:3px}
.about-prose__item{margin:0 0 var(--s-3)}
.about-prose__h3{font-family:var(--F);font-weight:500;font-size:24px;line-height:1.2;color:var(--ink);margin:0 0 6px}
.about-more,.about-prose a.about-more{font-family:var(--U);font-size:15px;font-weight:500;color:var(--ink);text-decoration:none;border-bottom:1px solid var(--mustard);padding-bottom:2px}
.about-more--dark{color:var(--charcoal-fg)}
.about-more{position:relative}
.about-more::after{content:"";position:absolute;left:0;right:0;top:-12px;bottom:-12px}
@media (max-width:760px){
  .about-band__grid{grid-template-columns:minmax(0,1fr)}
}
`;
