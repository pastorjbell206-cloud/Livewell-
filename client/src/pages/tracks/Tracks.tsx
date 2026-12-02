/**
 * /tracks: the tracks. A track is a few numbered sessions of about ten
 * minutes, in order, each one using a page or tool the site already has and
 * ending by asking something of the reader (lib/tracks.ts; the data is
 * client/public/tracks/, listed in its index.json).
 *
 * The page lists the tracks that are written, one small card each: who it is
 * for, its name, how many sessions it has and the reader's place in it. A
 * card opens the track's own page, where the sessions, "Start" or "Continue",
 * the leader's guide and the printed track are; then, plainly, the roads of /start (lib/startRoads) that have no
 * track yet, each linking to its steps on /start, which stay as they are. A
 * book studied chapter by chapter ("Deep in one") grows from no road and is
 * listed with the rest.
 */
import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronRight, LifeBuoy, Lock, Milestone, Users } from "lucide-react";

import Layout from "@/components/Layout";
import LoadFailed from "@/components/LoadFailed";
import { SEOMeta } from "@/components/SEOMeta";
import { SAVE_FAILED } from "@/components/TakeItWithYou";
import InnerHead from "@/components/art/InnerHead";
import { ROADS, roadHref } from "@/lib/startRoads";
import { fetchTrackIndex, nextSession, trackHref, trackToContinue, type TrackBrief, type TrackProgress } from "@/lib/tracks";
import { ContinueLine, ProgressBar, useLoad, useTracksProgress } from "./parts";
import "./tracks.css";

/**
 * One track, one card: who it is for, its name, how many sessions, and the
 * reader's place when they have begun it. The whole card opens the track's
 * own page, where its sessions, its leader's guide and its printed form are.
 */
function TrackCard({ t, entry }: { t: TrackBrief; entry?: TrackProgress }) {
  const total = t.sessions.length;
  const next = nextSession(entry, total);
  const started = !!entry;
  return (
    <li>
      {/* The whole card is the link (44px and more each way), not only its name. */}
      <Link href={trackHref(t.slug)} className="tk-track" aria-labelledby={`tk-t-${t.slug}`} aria-describedby={`tk-f-${t.slug}`}>
        <span className="tk-track__body">
          <span className="eyebrow tk-track__for">{t.for}</span>
          <h3 className="tk-track__title">
            <span id={`tk-t-${t.slug}`}>{t.title}</span>
          </h3>
          <span className="tk-track__facts" id={`tk-f-${t.slug}`}>
            {total} sessions, about {t.minutes} minutes each
            {started && next !== null ? `. You are on session ${next}.` : started ? ". You have done them all." : ""}
          </span>
          {started && <ProgressBar total={total} entry={entry} now={next} />}
        </span>
        <ChevronRight className="tk-track__go" aria-hidden="true" size={22} strokeWidth={1.75} />
      </Link>
    </li>
  );
}

/** The tracks shown first; "Show all N tracks" opens the rest in place (world-class 3.6). */
export const FIRST_TRACKS = 6;

export default function Tracks() {
  const { data, retry } = useLoad("index", fetchTrackIndex);
  const [all, setAll] = useState(false);
  const { progress, kept } = useTracksProgress();
  const next = trackToContinue(progress);
  const written = new Set((data?.tracks ?? []).map((t) => t.road));
  const coming = ROADS.filter((r) => !written.has(r.id));

  return (
    <Layout>
      <SEOMeta
        title="Tracks: Short Sessions in Order, Step by Step"
        description="Every track of the LiveWell Academy: short sessions in order, each with a leader's guide, from first questions and the Bible's story to study, doctrine, history and daily life."
        url="https://www.livewellbyjamesbell.co/tracks"
      />
      <div className="tk-page">
        <InnerHead
          path="/tracks"
          title="Tracks"
          line="A track is a few short sessions, in order. Each one opens something on this site, then asks one thing of you."
          plate="tree"
        />

        <section className="tk-sec" aria-labelledby="tk-ready">
          <div className="tk-in">
            {next && <ContinueLine next={next} />}
            <p className="tk-p">
              Every track here belongs to a program of the <Link href="/academy">LiveWell Academy</Link>, which sets them in order from your first questions to reading the Bible well, with a
              certificate for each one you finish.
            </p>
            <p className="tk-label">
              <Milestone aria-hidden="true" size={18} strokeWidth={1.75} />
              Ready now
            </p>
            <h2 id="tk-ready" className="tk-h2">
              Choose a track
            </h2>
            {data === undefined && <div className="tk-wait" data-lw-loading aria-busy="true" />}
            {data === null && <LoadFailed what="The list of tracks" onRetry={retry} backHref="/start" backLabel="Start here" />}
            {data && (
              <>
                <ul className="tk-tracks">
                  {/* The first few in their order, and any the reader has begun, wherever they sit. */}
                  {data.tracks
                    .filter((t, i) => all || i < FIRST_TRACKS || progress.tracks[t.slug])
                    .map((t) => (
                      <TrackCard key={t.slug} t={t} entry={progress.tracks[t.slug]} />
                    ))}
                </ul>
                {!all && data.tracks.length > FIRST_TRACKS && (
                  <button type="button" className="btn btn--quiet tk-all" onClick={() => setAll(true)}>
                    Show all {data.tracks.length} tracks
                  </button>
                )}
              </>
            )}
            <p className="tk-note">
              <Lock aria-hidden="true" size={18} strokeWidth={1.75} />
              <span>Your place and your answers are kept on this device only. There is no account, and nothing is sent anywhere.</span>
            </p>
            {!kept && <p className="tk-note tk-note--alert">{SAVE_FAILED}</p>}
          </div>
        </section>

        {data && coming.length > 0 && (
          <section className="tk-sec tk-sec--warm" aria-labelledby="tk-coming">
            <div className="tk-in">
              <h2 id="tk-coming" className="tk-h2">
                Coming
              </h2>
              <p className="tk-p">These are not written yet. Until each one is, its road on the Start page is the place to begin.</p>
              <ul className="tk-coming">
                {coming.map((r) => (
                  <li key={r.id}>
                    <span>
                      <span className="tk-coming__name">{r.chip}</span>
                      <span className="tk-coming__line">{r.title}. Not written yet.</span>
                    </span>
                    <Link href={roadHref(r.id)}>
                      The road for now <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="tk-sec" aria-label="With a group, and help">
          <div className="tk-in">
            <p className="tk-label">
              <Users aria-hidden="true" size={18} strokeWidth={1.75} />
              With a group
            </p>
            <p className="tk-p">
              Every session ends with a guide for a group: a question to open with, three to talk over, and something to pray about. It prints on one sheet. Every track has a leader's guide, offered
              on its own page, and every track prints whole, a session to a sheet.
            </p>
            <p className="lw-newline">
              <LifeBuoy aria-hidden="true" size={22} strokeWidth={1.75} />
              <span>
                In a hard season right now? <Link href="/help">Find help for what you are facing</Link>.
              </span>
            </p>
          </div>
        </section>
      </div>
    </Layout>
  );
}
