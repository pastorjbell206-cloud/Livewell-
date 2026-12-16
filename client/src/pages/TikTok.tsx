/**
 * /tiktok: the one page the TikTok profile links to (@livewellbyjamesbell).
 * A viewer arrives from a 60-second video and needs three things, in this
 * order: the full answer to the question they just watched, a way to get new
 * essays by email, and a way into the rest of the site.
 *
 * The list is lib/tiktokVideos.json: one row per video in the "Hard
 * questions" series, with the date it posts (Eastern) and the page it was
 * written from. A video is listed only once its date has come, newest first,
 * so the page never shows an answer to a video nobody has seen. Every href is
 * a live piece in the apologetics library; tiktok.test.tsx checks each one
 * against client/public/questions/index.json.
 */
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { SubstackSignupForm } from "@/components/SubstackSignupForm";
import { channelUrl } from "@/lib/channels";
import videos from "@/lib/tiktokVideos.json";
import "./questions/questions.css";

export interface TikTokVideo {
  id: string;
  /** The day the video posts, Eastern, as YYYY-MM-DD. */
  date: string;
  question: string;
  href: string;
}

/** The videos that have posted by `today` (YYYY-MM-DD), newest first. */
export function postedVideos(today: string, all: TikTokVideo[] = videos): TikTokVideo[] {
  return all.filter((v) => v.date <= today).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Today's date in Eastern time, where the videos are scheduled. */
function todayEastern(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Detroit" }).format(new Date());
}

export default function TikTok() {
  const list = postedVideos(todayEastern());
  const youtube = channelUrl("youtube");
  return (
    <Layout>
      <SEOMeta
        title="From TikTok: the full answers"
        description="Every LiveWell TikTok video is the short version. Here is each question with the full answer, the evidence, and every source."
        url="https://www.livewellbyjamesbell.co/tiktok"
      />
      <PageHead
        door="From TikTok"
        title="The full answers"
        line="Each video is the short version. Here is every question with the whole answer and its sources."
        plate="lens"
        width="var(--w-default)"
      />

      <section className="qx-sec" aria-labelledby="tt-list-title">
        <div className="qx-wrap">
          <h2 id="tt-list-title" className="qx-h2">The questions, newest first</h2>
          <ul className="qx-areas">
            {list.map((v) => (
              <li key={v.id}>
                <Link href={v.href} className="qx-area">
                  <h3 className="qx-area__title">{v.question}</h3>
                  <span className="qx-area__count">
                    Read the full answer <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p style={{ margin: "var(--s-4) 0 0" }}>
            <Link href="/questions" className="btn btn--quiet">
              See every question in the library
            </Link>
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "56px var(--gutter)" }} aria-labelledby="tt-mail-title">
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <h2 id="tt-mail-title" className="qx-h2">New essays by email</h2>
          <p style={{ fontFamily: "var(--B)", color: "var(--ink-muted)", lineHeight: 1.6, margin: "0 0 var(--s-3)" }}>
            Longer pieces on the same hard questions, free. Substack sends a message to confirm, and you can leave at any time.
          </p>
          <SubstackSignupForm source="tiktok-page" />
        </div>
      </section>

      <section className="qx-sec" aria-labelledby="tt-more-title">
        <div className="qx-wrap">
          <h2 id="tt-more-title" className="qx-h2">New here</h2>
          <p style={{ display: "flex", flexWrap: "wrap", gap: 12, margin: 0 }}>
            <Link href="/start" className="btn">
              Start where you are
            </Link>
            {youtube && (
              <a href={youtube} className="btn btn--quiet" target="_blank" rel="noopener noreferrer">
                Watch the longer films on YouTube
              </a>
            )}
            <Link href="/about" className="btn btn--quiet">
              Who is James Bell
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
