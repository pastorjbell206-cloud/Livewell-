/**
 * One family devotion (/family/devotions/:id): its own page, title and share
 * link, for each of the 72 weekly devotions (their frozen ids) and each day of
 * the daily sets ("advent-6", "holy-week-1", "thanksgiving-7"). The parts in
 * order (Read, Talk, Ask, Do, Remember, Pray), "Start at the table" for table
 * mode (?mode=table, TableMode.tsx), Send, Save and Print, and a print
 * stylesheet so the page prints as one card (.tb- in index.css).
 *
 * Data: client/public/family/index.json (scripts/build-family-index.mjs) for
 * the row, then the one library file that holds the devotion. Position on
 * this device (lib/familyTable): where the devotion sits in its set, the week
 * of the year when it is tonight's, and the last one done; never a streak.
 *
 * Part two (U21): Ask offers the age bands where a devotion has them (the
 * choice kept on this device); a weekly devotion suggests three short nights,
 * each a door into table mode at its first step; and some weeks end with a
 * line for the grown-ups and the page behind tonight.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useParams, useSearch } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import { PageHead } from "@/components/editorial/PageHead";
import ScriptureNote from "@/components/ScriptureNote";
import LoadFailed from "@/components/LoadFailed";
import TurnNav from "@/components/TurnNav";
import { SAVE_FAILED, TakeItWithYou } from "@/components/TakeItWithYou";
import { Position } from "@/components/study/Position";
import { localISODate } from "@/lib/familyYear";
import { readCatechismPlace } from "@/lib/familyCatechism";
import {
  catechismFor,
  devotionHref,
  lastDone,
  nightLabel,
  placeOf,
  readFamilyProgress,
  recordDevotionDone,
  strandOf,
  tableHref,
  tonightOn,
  weekOfYear,
  whenSaid,
  type CatechismLine,
  type FamilyIndex,
  type FamilyIndexRow,
  type FamilyProgress,
} from "@/lib/familyTable";
import { trackFamilyDevotionComplete } from "@/lib/telemetry";
import TableMode, { TableFrame } from "./TableMode";
import { PartBody, nightsOf, partsOf, type AskChoice } from "./DevotionParts";
import { useDevotion, useFamilyBand, type Devotion } from "./useFamilyData";
import { filmForDevotion, useFamilyFilms, type FamilyFilm } from "@/lib/familyFilms";
import WatchFirst, { WatchFirstPrintLine } from "./WatchFirst";
import { toolsOfferedAt } from "@/lib/toolOffers";

const SITE = "https://www.livewellbyjamesbell.co";

/** The devotion before and after this one in its own set (or strand). */
function neighbours(row: FamilyIndexRow, index: FamilyIndex): { prev?: FamilyIndexRow; next?: FamilyIndexRow } {
  const same = index.devotions.filter((r) => r.kind === row.kind && r.set === row.set && strandOf(r, index)?.key === strandOf(row, index)?.key);
  const at = same.findIndex((r) => r.id === row.id);
  return { prev: same[at - 1], next: same[at + 1] };
}

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", padding: "var(--s-6) 0" }}>
      <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(30px, 4vw, 40px)", fontWeight: 400, color: "var(--ink)", margin: "0 0 12px" }}>{title}</h1>
      <div className="tb-text">{children}</div>
    </div>
  );
}

export default function DevotionPage() {
  const { id = "" } = useParams<{ id: string }>();
  const query = new URLSearchParams(useSearch());
  const table = query.get("mode") === "table";
  const step = Math.max(1, Math.floor(Number(query.get("step")) || 1)) - 1;
  const [, navigate] = useLocation();
  const { state, retry } = useDevotion(id);
  const ask = useFamilyBand();
  // "Watch first": the film this devotion offers, from the generated map; ?watch=1 opens it.
  const film = filmForDevotion(useFamilyFilms(), id);
  const watch = query.get("watch") === "1";

  // "Before this" and "Next" keep this page mounted and only change the id:
  // start the new devotion at its top, not at the bottom where the link was.
  const shownId = useRef(id);
  useEffect(() => {
    if (shownId.current === id) return;
    shownId.current = id;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" }); // a new page, not a glide up through the last one
  }, [id]);

  // The reader's own calendar and what this device remembers. There is no
  // server render to agree with, so both are read as the page first renders.
  const [today] = useState(() => localISODate());
  const [progress, setProgress] = useState<FamilyProgress>(() => readFamilyProgress());
  // Remember asks the question this family is on (its own place, from question 1), not the calendar's.
  const [place] = useState(() => readCatechismPlace());
  const [finished, setFinished] = useState<{ key: string; ok: boolean } | null>(null);
  const finishKey = `${id}|${table ? "table" : "page"}`;
  const done = finished?.key === finishKey ? { ok: finished.ok } : null;

  const finish = () => {
    const result = recordDevotionDone(id, today);
    setProgress(result.progress);
    setFinished({ key: finishKey, ok: result.ok });
    // One event per devotion per night on this device, however many taps.
    if (!result.already) trackFamilyDevotionComplete(id, table ? "table" : "page");
  };

  if (state.status !== "ready") {
    const body =
      state.status === "failed" ? (
        <LoadFailed what="This devotion" onRetry={retry} backHref="/family/devotions" backLabel="All family devotions" />
      ) : state.status === "missing" ? (
        <Message title="That devotion isn't here">
          <p>
            The address may be mistyped, or the devotion may have moved. <Link href="/family/devotions" className="tb-link">See all the family devotions</Link>.
          </p>
        </Message>
      ) : (
        <p role="status" style={{ fontFamily: "var(--U)", color: "var(--ink-muted)", textAlign: "center", padding: "var(--s-6) 0" }}>
          Loading…
        </p>
      );
    return table ? (
      <TableFrame title="Family devotion" leaveHref={devotionHref(id)}>
        {body}
      </TableFrame>
    ) : (
      <Layout>
        <section style={{ background: "var(--bone)", padding: "0 16px var(--s-6)" }}>{body}</section>
      </Layout>
    );
  }

  const { index, devotion } = state;
  const { row } = devotion;
  const mine = catechismFor(index.catechism, place);
  const catechism = mine?.line ?? null;
  const own = mine?.own ?? false;
  const meta = (
    <SEOMeta title={`${row.title}: A Family Devotion`} description={row.description} url={`${SITE}/family/devotions/${row.id}`} type="article" />
  );

  if (table) {
    return (
      <>
        {meta}
        <TableMode
          devotion={devotion}
          catechism={catechism}
          own={own}
          ask={ask}
          film={film}
          step={step}
          onStepChange={(i) => navigate(`${devotionHref(row.id)}?mode=table&step=${i + 1}`, { replace: true })}
          onFinish={finish}
          finished={done}
        />
      </>
    );
  }

  return (
    <Layout>
      {meta}
      <DevotionView devotion={devotion} index={index} catechism={catechism} own={own} ask={ask} film={film} watch={watch} today={today} progress={progress} done={done} onFinish={finish} />
    </Layout>
  );
}

function DevotionView({
  devotion,
  index,
  catechism,
  own,
  ask,
  film,
  watch,
  today,
  progress,
  done,
  onFinish,
}: {
  devotion: Devotion;
  index: FamilyIndex;
  catechism: CatechismLine | null;
  own: boolean;
  ask: AskChoice;
  /** The Bible Explorer film this devotion offers, if any. */
  film: FamilyFilm | null;
  /** The link asked for the film (?watch=1): open it as the page arrives. */
  watch: boolean;
  today: string;
  progress: FamilyProgress;
  done: { ok: boolean } | null;
  onFinish: () => void;
}) {
  const { row } = devotion;
  const tonight = tonightOn(today)?.id === row.id;
  const setInfo = row.set ? index.sets[row.set] : undefined;
  const kicker = tonight ? "Tonight" : row.kind === "weekly" ? row.theme : setInfo?.label;
  const place = placeOf(row, index);
  const last = lastDone(progress);
  const lastRow = last ? index.devotions.find((r) => r.id === last.id) : undefined;
  const doneTonight = progress.done.some((d) => d.id === row.id && d.date === today);
  const { prev, next } = neighbours(row, index);
  const parts = partsOf(devotion, catechism);
  // Three short nights suit a weekly devotion; a day of a daily set is already short.
  const nights = row.kind === "weekly" ? nightsOf(parts) : [];
  // A tool for the parents where one does a job this devotion raises (data/tool-offers.json).
  const tools = toolsOfferedAt("devotions", row.id);

  return (
    <div className="tb-page">
      <PageHead
        eyebrow={
          <>
            <Link href="/family" style={{ color: "inherit" }}>
              Family
            </Link>
            {kicker && <span>· {kicker}</span>}
          </>
        }
        title={row.title}
        lede={[nightLabel(row, today), row.passage, row.kind === "weekly" ? "About ten minutes" : null].filter(Boolean).join(" · ")}
        actions={
          <Link href={tableHref(row.id)} className="pg-action no-print">
            Start at the table
          </Link>
        }
        width="var(--w-prose)"
      />
      <section className="tb-page__body" style={{ background: "var(--bone)", padding: "var(--s-3) 16px var(--s-7)" }}>
        <article className="tb-devotion print-paper">
          <p className="tb-line" style={{ margin: "0 0 var(--s-3)" }}>
            {place && <Position current={place.current} total={place.total} unit={place.unit} of={row.kind === "weekly" ? index.strands?.find((s) => s.key === row.strand)?.label ?? "Weekly devotions" : setInfo?.label} />}
            {tonight && row.kind === "weekly" && <span> · Week {weekOfYear(today)} of the year</span>}
            {lastRow && last && (
              <>
                <br />
                Last time: {lastRow.title}, {whenSaid(last.date, today)}
              </>
            )}
          </p>
          {nights.length === 3 && (
            <p className="tb-nights no-print">
              <span>Three short nights instead of one:</span>{" "}
              {nights.map((night, i) => (
                <span key={night.step}>
                  {i > 0 && "; "}
                  <Link href={`${tableHref(row.id)}&step=${night.step}`} className="tb-nights__link">
                    {night.label}
                  </Link>
                </span>
              ))}
              .
            </p>
          )}
          {film && (
            <>
              <WatchFirst key={film.slug} film={film} startOpen={watch} />
              <WatchFirstPrintLine film={film} />
            </>
          )}
          {parts.map((part) => (
            <section key={part.id} className="tb-section" aria-labelledby={`tb-${part.id}`}>
              <h2 id={`tb-${part.id}`} className="tb-section__title">
                {part.title}
              </h2>
              <PartBody part={part} devotion={devotion} catechism={catechism} ask={ask} own={own} />
              {part.id === "read" && <ScriptureNote rendering={devotion.rendering === "bsb" ? "bsb" : "paraphrase"} />}
            </section>
          ))}
          {/* Save and Print come after Pray, the last part, so the reading starts near the top (it began 510 px down a phone, under four buttons). */}
          <TakeItWithYou title={row.title} kind="Family devotion" href={devotionHref(row.id)} summary={row.description} print />
          {row.grownups && (
            <aside className="tb-grownups no-print" aria-labelledby="tb-grownups">
              <p id="tb-grownups" className="tb-label">
                For the grown-ups
              </p>
              <p className="tb-grownups__line">{row.grownups.line}</p>
              <Link href={row.grownups.href} className="tb-link">
                {row.grownups.title}
              </Link>
            </aside>
          )}
          {tools.length > 0 && (
            <aside className="tb-grownups no-print" aria-labelledby="tb-tools">
              <p id="tb-tools" className="tb-label">
                For the grown-ups, a tool
              </p>
              {tools.map((t) => (
                <p key={t.id} className="tb-grownups__line">
                  <Link href={t.href} className="tb-link">
                    {t.name}
                  </Link>
                  <br />
                  {t.job}
                </p>
              ))}
            </aside>
          )}
          <div className="tb-done no-print">
            <button type="button" className="pg-action" onClick={onFinish}>
              We did this tonight
            </button>
            <p className="tb-done__note" aria-live="polite">
              {done ? (done.ok ? "Done. This device will remember that you did this one tonight." : SAVE_FAILED) : doneTonight ? "Done tonight, on this device." : ""}
            </p>
            {(done || doneTonight) && (
              <Link href="/family/tonight" className="tb-link">
                What the other nights this week hold
              </Link>
            )}
          </div>
          <TurnNav
            prev={prev ? { href: devotionHref(prev.id), title: prev.title } : null}
            next={next ? { href: devotionHref(next.id), title: next.title } : null}
            label="The devotion before and the devotion after"
            prevLabel="Before this"
            nextLabel="Next devotion"
          />
          <p className="tb-more no-print" style={{ margin: "var(--s-2) 0 0", paddingTop: 0, borderTop: 0 }}>
            <Link href="/family/devotions" className="tb-link">
              All family devotions
            </Link>
          </p>
        </article>
      </section>
    </div>
  );
}
