/**
 * /study/films/bible: LiveWell Bible Films, the numbered collection of
 * longer teaching films (lib/bibleFilms.ts). A live film links to its own
 * page; one still being made is listed plainly, with no link.
 */
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { LIBRARY_PATH } from "@/lib/filmLibrary";
import { BIBLE_FILMS, COLLECTION, bibleFilmHref, isLive } from "@/lib/bibleFilms";
import "./film-library.css";

export default function BibleFilmsCollection() {
  return (
    <Layout>
      <SEOMeta
        title="LiveWell Bible Films"
        description="Longer films on the questions at the center of the Christian faith, each built from Scripture and the church's own sources, with study notes under every film."
        url="https://www.livewellbyjamesbell.co/study/films/bible"
      />
      <PageHead
        door="Bible films"
        doorHref={LIBRARY_PATH}
        title="LiveWell Bible Films"
        line="Know what you believe, understand why, and learn to live it well. Longer films, each with study notes."
        width="var(--w-content)"
      />
      <section className="rw">
        <div className="rw__wrap">
          <h2 className="fl-h2">{COLLECTION}</h2>
          <ol className="bf-list">
            {BIBLE_FILMS.map((f) => (
              <li key={f.n} className="bf-list__item">
                <span className="bf-list__n" aria-hidden="true">
                  {String(f.n).padStart(2, "0")}
                </span>
                {isLive(f) ? (
                  <Link href={bibleFilmHref(f.slug)} className="bf-list__title">
                    {f.title}
                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="bf-list__title bf-list__title--later">
                    {f.title} <span className="bf-list__soon">In production</span>
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="rw__all">
            <Link href={LIBRARY_PATH} className="btn btn--quiet">
              Every film on LiveWell
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
