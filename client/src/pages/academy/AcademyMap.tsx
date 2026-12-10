/**
 * The Academy's map at a glance (redesign Round 1, 2026-12-07): the whole road
 * as one ring, the five levels as tiles each with its own ring, and one button
 * for the next session. Everything is read from the tracks' own record on this
 * device (lib/tracks, lib/academy); nothing new is stored.
 */
import { Link } from "wouter";
import ProgressRing from "@/components/ProgressRing";
import { hoursLabel, programMinutes, programProgress, roadAsProgram, levelAnchor, type Program } from "@/lib/academy";
import { trackToContinue, type TracksProgress } from "@/lib/tracks";
import { programResume, type AcademyData } from "./parts";


export default function AcademyMap({ data, progress }: { data: AcademyData; progress: TracksProgress }) {
  const all: Program[] = data.programs.programs;
  const levels = data.programs.levels;
  const road = programProgress(roadAsProgram(all), data.briefs, progress);
  const roadPrograms = all.filter((p) => !p.beside).sort((a, b) => (a.level ?? 0) - (b.level ?? 0));
  const nextProgram = roadPrograms.find((p) => !programProgress(p, data.briefs, progress).complete) ?? roadPrograms[0];
  // The track the reader last touched leads; with none, the road's first unfinished program.
  const last = trackToContinue(progress);
  const resume = last ? { href: last.href, label: `Continue: ${last.title}, session ${last.n}` } : nextProgram ? programResume(nextProgram, data, progress) : null;
  const pct = road.total ? Math.round((road.done / road.total) * 100) : 0;

  return (
    <section className="ac-map" aria-labelledby="ac-map-title">
      <div className="ac-map__in">
        <div className="ac-map__you">
          <ProgressRing done={road.done} total={road.total} size={96} label={`${road.done} of ${road.total} sessions done`} />
          <div>
            <h2 id="ac-map-title" className="ac-map__title">
              {road.done > 0 ? "Your road so far" : "Your road starts here"}
            </h2>
            <p className="ac-map__count">
              {road.done > 0 ? `${road.done} of ${road.total} sessions done, ${pct}%` : `${road.total} sessions, about ten minutes each`}
            </p>
            {resume && (
              <Link href={resume.href} className="btn ac-map__go">
                {road.done > 0 ? resume.label : "Start session 1"}
              </Link>
            )}
          </div>
        </div>
        <ol className="ac-map__levels" aria-label="The five levels">
          {levels.map((l) => {
            const ps = all.filter((p) => p.level === l.n && !p.beside);
            const prs = ps.map((p) => programProgress(p, data.briefs, progress));
            const done = prs.reduce((n, x) => n + x.done, 0);
            const total = prs.reduce((n, x) => n + x.total, 0);
            const minutes = ps.reduce((m, p) => m + programMinutes(p, data.briefs), 0);
            return (
              <li key={l.n} data-level={l.n} className={total && done >= total ? "is-done" : done ? "is-going" : ""}>
                <a href={`#${levelAnchor(l.n)}`} className="ac-map__level">
                  <span className="ac-map__badge">
                    <ProgressRing done={done} total={total} size={52} label={`Level ${l.n}: ${done} of ${total} sessions done`} />
                    <span className="ac-map__n" aria-hidden="true">
                      {l.n}
                    </span>
                  </span>
                  <span className="ac-map__text">
                    <span className="ac-map__name">{l.title}</span>
                    <span className="ac-map__meta">
                      {total && done >= total ? `All ${total} sessions done` : done ? `${done} of ${total} sessions done` : `${total} sessions`}
                      {minutes ? `, ${hoursLabel(minutes).toLowerCase()}` : ""}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
