/**
 * Family Catechism (/family/catechism) — a New City Catechism-style set of 76
 * questions a family learns and discusses together. A family has its own
 * place, from question 1, kept on this device (audit 2026-11, F4); a household
 * learning with a church can follow the calendar's weekly pick instead, which
 * walks every question in turn and starts again (lib/familyCatechism.ts). Each
 * question opens to an adult answer, a child's version, the Scripture, a short
 * commentary, and a prayer. Data: /family-catechism.json.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@/hooks/useProgress";
import { Link } from "wouter";
import { ChevronDown, Mic } from "lucide-react";
import Layout from "@/components/Layout";
import AlsoIn from "@/components/art/AlsoIn";
import PageHead from "@/components/art/PageHead";
import SectionHead from "@/components/art/SectionHead";
import CatechismPractice from "./family/CatechismPractice";
import CatechismWeek, { QuestionExtras, type CatechismEntry } from "./family/CatechismWeek";
import WatchFirst from "./family/WatchFirst";
import { filmForQuestion, useFamilyFilms, type FamilyFilm } from "@/lib/familyFilms";
import "./home/home.css";
import { SEOMeta } from "@/components/SEOMeta";
import ScriptureNote from "@/components/ScriptureNote";
import LoadFailed from "@/components/LoadFailed";
import { fetchJson } from "@/lib/fetch-json";
import { SAVE_FAILED } from "@/components/TakeItWithYou";
import { CATECHISM_PRACTICE_KEY, catechismWeekIndex, familyQuestionIndex, isPracticePlace, nextPlace, readCatechismPlace, saveCatechismPlace, type CatechismPlace, type PracticePlace } from "@/lib/familyCatechism";
import { readStoredJSON, writeStoredJSON } from "@/lib/storage";

type Entry = CatechismEntry;

function isEntries(x: unknown): x is Entry[] {
  return Array.isArray(x) && x.every((e) => typeof e?.number === "number" && typeof e?.question === "string" && typeof e?.part === "string");
}

const quiet = { fontFamily: "var(--U)", fontSize: "14px", fontWeight: 600, color: "var(--ink)", background: "none", border: "1px solid var(--borderdk)", borderRadius: "var(--radius-sm)", minHeight: "44px", padding: "0 16px", cursor: "pointer" } as const;

function QuestionCard({ e, film, highlight, anchor, open, setOpen, learned, onToggleLearned, onStartHere }: {
  e: Entry;
  /** The Bible Explorer film that matches this question, if any. */
  film?: FamilyFilm | null;
  highlight?: boolean;
  /** The list's card carries the question's address (#q14), so a link can open it. */
  anchor?: boolean;
  open: number | null;
  setOpen: (n: number | null) => void;
  learned?: boolean;
  onToggleLearned?: () => void;
  /** Make this the family's question (its own place in the catechism). */
  onStartHere?: () => void;
}) {
  const isOpen = open === e.number;
  return (
    <div id={anchor ? `q${e.number}` : undefined} style={{ background: "var(--card)", border: `1px solid ${highlight ? "var(--mustard)" : "var(--border)"}`, borderRadius: "var(--radius-sm)", overflow: "hidden", scrollMarginTop: "90px" }}>
      <button type="button" onClick={() => setOpen(isOpen ? null : e.number)} aria-expanded={isOpen}
        style={{ width: "100%", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", padding: "16px var(--s-4)", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
        <span style={{ display: "flex", gap: "12px" }}>
          <span style={{ fontFamily: "var(--F)", fontSize: "18px", color: "var(--mustard-text)", fontWeight: 500, minWidth: "28px" }}>{learned ? "✓" : e.number}</span>
          <span style={{ fontFamily: "var(--F)", fontSize: "18px", fontWeight: 500, color: "var(--ink)", lineHeight: 1.3 }}>{e.question}</span>
        </span>
        <ChevronDown size={18} aria-hidden style={{ flexShrink: 0, color: "var(--ink-muted)", marginTop: "4px", transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
      </button>
      {isOpen && (
        <div style={{ padding: "0 var(--s-4) var(--s-4)", borderTop: "1px solid var(--border)" }}>
          <p style={{ fontFamily: "var(--F)", fontSize: "19px", lineHeight: 1.5, color: "var(--ink)", margin: "16px 0" }}>{e.answer}</p>
          <div style={{ marginBottom: "16px" }}>
            <span className="eyebrow">For the little ones</span>
            <p style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.6, color: "var(--ink-muted)", marginTop: "4px" }}>{e.kidsAnswer}</p>
          </div>
          <QuestionExtras e={e} />
          <p style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.7, color: "var(--ink-muted)", marginBottom: e.prayer ? "16px" : 0 }}>{e.commentary}</p>
          {e.prayer && (
            <p style={{ fontFamily: "var(--F)", fontSize: "15px", fontStyle: "italic", lineHeight: 1.7, color: "var(--ink-muted)", borderLeft: "2px solid var(--mustard)", paddingLeft: "14px" }}>{e.prayer}</p>
          )}
          {film && <WatchFirst key={film.slug} film={film} backLabel="Back to the question" />}
          {onToggleLearned && (
            <button type="button" onClick={onToggleLearned}
              style={{ marginTop: "18px", fontFamily: "var(--U)", fontSize: "13px", fontWeight: 600, color: learned ? "var(--mustard-text)" : "var(--ink-muted)", background: "none", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", minHeight: "44px", padding: "8px 14px", cursor: "pointer" }}>
              {learned ? "✓ Learned" : "Mark learned"}
            </button>
          )}
          {onStartHere && (
            <button type="button" onClick={onStartHere}
              style={{ marginTop: "18px", marginLeft: onToggleLearned ? "10px" : 0, fontFamily: "var(--U)", fontSize: "13px", fontWeight: 600, color: "var(--ink-muted)", background: "none", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", minHeight: "44px", padding: "8px 14px", cursor: "pointer" }}>
              Make this our question
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** The question a #q14 address names, or null. */
function hashQuestion(): number | null {
  if (typeof window === "undefined") return null;
  const m = window.location.hash.match(/^#q(\d+)$/);
  return m ? Number(m[1]) : null;
}

export default function FamilyCatechism() {
  // Loading, failed, and loaded are distinct states keyed to a retry nonce
  // (the HowTos pattern), so a failed fetch offers a retry instead of
  // "Loading…" forever.
  const [loaded, setLoaded] = useState<Entry[] | null>(null);
  const [failedAt, setFailedAt] = useState<number | null>(null);
  const [nonce, setNonce] = useState(0);
  const failed = failedAt === nonce;
  // A link to one question (#q14, from "Go deeper" on a Bible chapter) opens it.
  const [open, setOpen] = useState<number | null>(() => hashQuestion());
  const { isDone, toggle, count, reset, persisted } = useProgress("lw-family-catechism-v1");
  const films = useFamilyFilms();
  // "Say this one aloud" on the week's card brings the practice card to its question.
  const [practice, setPractice] = useState<{ n: number; tick: number } | undefined>(undefined);
  const practiceRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let live = true;
    fetchJson("/family-catechism.json", isEntries)
      .then((d) => { if (live) setLoaded(d); })
      .catch(() => { if (live) setFailedAt(nonce); });
    return () => { live = false; };
  }, [nonce]);

  // Once the questions are on the page, the one the link named is brought into view.
  useEffect(() => {
    const n = hashQuestion();
    if (loaded && n !== null) requestAnimationFrame(() => document.getElementById(`q${n}`)?.scrollIntoView?.({ block: "start" }));
  }, [loaded]);

  const entries = useMemo(() => loaded ?? [], [loaded]);
  const parts = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, Entry[]>();
    for (const e of entries) {
      if (!map.has(e.part)) { map.set(e.part, []); order.push(e.part); }
      map.get(e.part)!.push(e);
    }
    return order.map((p) => ({ part: p, items: map.get(p)! }));
  }, [entries]);

  // A family's own place (audit 2026-11, F4): question 1 until it moves, kept
  // on this device. A household learning with a church can follow the
  // calendar's weekly question instead.
  const [place, setPlace] = useState<CatechismPlace>(() => readCatechismPlace());
  const [placeKept, setPlaceKept] = useState(true);
  const move = (next: CatechismPlace) => {
    setPlace(next);
    setPlaceKept(saveCatechismPlace(next));
  };
  const calendar = entries.length > 0 ? entries[catechismWeekIndex(new Date(), entries.length)] : undefined;
  const ours = entries.length > 0 ? entries[familyQuestionIndex(place, entries.length)] : undefined;
  const own = place.follow === "own";
  const learnAndGoOn = () => {
    if (!ours) return;
    if (!isDone(String(ours.number))) toggle(String(ours.number));
    move(nextPlace({ ...place, at: ours.number }, entries.length));
    setOpen(null);
  };

  return (
    <Layout>
      <div className="cw-page">
      <SEOMeta
        title="Family Catechism: 76 Questions and Answers"
        description="Seventy-six short questions and answers that teach the faith. Each week: a question, answers for adults and children, a verse, a reflection, a prayer."
        url="https://www.livewellbyjamesbell.co/family/catechism"
      />

      <PageHead
        door="Family"
        doorHref="/family"
        title="The Family Catechism"
        line="Short questions and answers that teach the faith."
        plate="quill"
      >
        <p className="cp-howto">
          <Link href="/how-tos/fam-how-to-use-a-family-catechism">New to this? How to use a family catechism</Link>
        </p>
      </PageHead>

      {/* THE FAMILY'S OWN PLACE, OR THE CALENDAR'S QUESTION */}
      {ours && (
        <section className="cw-week" style={{ background: "var(--bone-warm)", padding: "var(--s-5) var(--gutter)" }} aria-label={own ? "Your family's place in the catechism" : "This week's question"}>
          <div style={{ maxWidth: "var(--w-default)", margin: "0 auto" }}>
            <CatechismWeek
              e={ours}
              total={entries.length}
              label={own ? `Your family's place: Question ${ours.number} of ${entries.length}` : `This week: Question ${ours.number}`}
              film={filmForQuestion(films, ours.number)}
              onPractice={() => {
                // Kept as the card's place too, so a reload stays on it.
                const kept = readStoredJSON<PracticePlace>(CATECHISM_PRACTICE_KEY, isPracticePlace, { v: 1, at: ours.number });
                writeStoredJSON(CATECHISM_PRACTICE_KEY, { ...kept, at: ours.number });
                setPractice((p) => ({ n: ours.number, tick: (p?.tick ?? 0) + 1 }));
                practiceRef.current?.scrollIntoView?.({ block: "start" });
              }}
            />
            {own ? (
              <>
                <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "var(--s-3)" }}>
                  <button type="button" className="pg-action" onClick={learnAndGoOn}>
                    {ours.number >= entries.length ? "We learned it. Back to question 1" : "We learned it. Next question"}
                  </button>
                  {ours.number > 1 && (
                    <button type="button" style={quiet} onClick={() => move({ ...place, at: ours.number - 1 })}>
                      Go back one
                    </button>
                  )}
                </div>
                <p className="no-print" style={{ fontFamily: "var(--U)", fontSize: "14px", lineHeight: 1.6, color: "var(--ink-muted)", margin: "var(--s-3) 0 0", maxWidth: "62ch" }} aria-live="polite">
                  {placeKept ? "This device remembers which question your family is on. Stay on one as long as it takes." : SAVE_FAILED}
                  {calendar && (
                    <>
                      {" "}
                      If you're learning these with a church or a group, you can{" "}
                      <button type="button" onClick={() => move({ ...place, follow: "calendar" })} style={{ font: "inherit", fontWeight: 600, color: "var(--mustard-text)", background: "none", border: "none", padding: "12px 0", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "0.2em" }}>
                        follow the calendar's question instead
                      </button>
                      {" "}(this week it's question {calendar.number}).
                    </>
                  )}
                </p>
              </>
            ) : (
              <p className="no-print" style={{ fontFamily: "var(--U)", fontSize: "14px", lineHeight: 1.6, color: "var(--ink-muted)", margin: "var(--s-3) 0 0", maxWidth: "62ch" }} aria-live="polite">
                {placeKept ? "You're following the calendar, one question a week, the same for every household." : SAVE_FAILED}{" "}
                <button type="button" onClick={() => move({ ...place, follow: "own" })} style={{ font: "inherit", fontWeight: 600, color: "var(--mustard-text)", background: "none", border: "none", padding: "12px 0", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "0.2em" }}>
                  {place.at > 1 ? `Go back to your own place, question ${place.at}` : "Start at question 1 and go at your own pace"}
                </button>
              </p>
            )}
          </div>
        </section>
      )}

      {/* SAY IT ALOUD: one question on a card that turns to its answer. */}
      {entries.length > 0 && ours && (
        <section ref={practiceRef} id="say-it-aloud" className="home-sec home-sec--dark cp-sec" aria-labelledby="cp-title" style={{ scrollMarginTop: "80px" }}>
          <div className="home-wrap">
            <SectionHead dark icon={Mic} label="Say it aloud" title="One question at a time." id="cp-title" />
            <CatechismPractice
              entries={entries}
              startAt={ours.number}
              key={practice?.tick ?? 0}
              openAt={practice?.n}
              isKnown={(n) => isDone(String(n))}
              onToggleKnown={(n) => toggle(String(n))}
              knownCount={count}
              knownKept={persisted}
            />
          </div>
        </section>
      )}

      {/* EVERY QUESTION, BY PART */}
      <section className="cw-list" style={{ background: "var(--bone)", padding: "var(--s-5) var(--gutter) var(--s-7)" }}>
        <div style={{ maxWidth: "var(--w-default)", margin: "0 auto" }}>
          {failed && (
            <LoadFailed what="The catechism" onRetry={() => setNonce((n) => n + 1)} backHref="/family" backLabel="Back to Family" />
          )}
          {!loaded && !failed && (
            <p style={{ fontFamily: "var(--U)", color: "var(--ink-muted)", textAlign: "center", padding: "var(--s-6) 0" }} role="status">Loading the catechism…<span hidden data-lw-loading /></p>
          )}
          {entries.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "var(--s-4)" }}>
              <span style={{ fontFamily: "var(--U)", fontSize: "13px", fontWeight: 600, letterSpacing: "0.04em", color: "var(--ink-muted)" }}>
                {count} of {entries.length} learned{!persisted && `. ${SAVE_FAILED}`}
              </span>
              {count > 0 && (
                <button type="button" onClick={reset}
                  style={{ fontFamily: "var(--U)", fontSize: "13px", fontWeight: 600, color: "var(--ink-muted)", background: "none", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "7px 13px", cursor: "pointer" }}>
                  Reset progress
                </button>
              )}
            </div>
          )}
          {parts.length > 0 && <ScriptureNote rendering="bsb" />}
          {parts.map(({ part, items }) => (
            <div key={part} style={{ marginBottom: "var(--s-5)" }}>
              <h2 style={{ fontFamily: "var(--F)", fontSize: "clamp(22px, 3vw, 28px)", fontWeight: 400, color: "var(--ink)", marginBottom: "var(--s-3)", paddingBottom: "8px", borderBottom: "2px solid var(--mustard)" }}>{part}</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {items.map((e) => <QuestionCard key={e.number} e={e} film={filmForQuestion(films, e.number)} anchor open={open} setOpen={setOpen} learned={isDone(String(e.number))} onToggleLearned={() => toggle(String(e.number))} onStartHere={own && ours?.number === e.number ? undefined : () => { move({ v: 1, follow: "own", at: e.number }); window.scrollTo({ top: 0 }); }} />)}
              </div>
            </div>
          ))}
        </div>
      </section>
      </div>
      <AlsoIn path="/family/catechism" />
    </Layout>
  );
}
