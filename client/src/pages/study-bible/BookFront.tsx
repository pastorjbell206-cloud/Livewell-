/**
 * A book's page (/study/bible/:book). What a reader came for is first: under
 * the name and its one line, the chapters as tiles, then "Contents", a closed
 * list of the page's own parts that opens on a press and jumps to each (the
 * page ran to some forty-nine screens on a phone with the chapters two and a
 * half screens down). Then the book at a glance (BookGlance: where it sits,
 * its kind, who wrote it and when as the notes put it, and its outline as a
 * band), then the introduction in the reading face. The longest notes (the
 * text, how it has been read, further reading) open on a tap.
 *
 * The chapters and the closed Contents bar are drawn from the book's own
 * record (books.json), which is there at first paint, so nothing that loads
 * later moves them.
 */
import { useId, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronDown, Clapperboard, ListTree } from "lucide-react";

import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { fetchCatalogue } from "@/lib/catalogue";
import { chapterHref, type BibleBook } from "@/lib/bible";
import {
  fetchDoctrines,
  fetchIntro,
  fetchNotesIndex,
  fetchStory,
  fetchStoryline,
  itemsForPassage,
  spreadKinds,
  type BookIntro,
} from "@/lib/bible-notes";
import { Band, H2, H3, Pill, Prose, RelatedList, kicker, useLoad } from "./shared";
import BookGlance from "./BookGlance";
import BookTeaching, { teachingContents } from "./BookTeaching";
import FilmsHere from "@/components/FilmsHere";
import { loadBookFilms } from "@/lib/bookFilms";
import { fetchBookMeta } from "./bookFacts";
import "../home/home.css";
import "./bible.css";

function More({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="bk-more">
      <summary>
        <span>{title}</span>
        <ChevronDown aria-hidden="true" size={20} strokeWidth={1.75} />
      </summary>
      <div className="bk-more__body">{children}</div>
    </details>
  );
}

/**
 * "Contents": the page's parts, each a jump to its place. Closed until it is
 * pressed, so it takes one line under the chapters whatever the page holds.
 */
function PageContents({ name, parts }: { name: string; parts: { id: string; h: string }[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="bk-toc" data-open={open}>
      <button type="button" className="bk-toc__btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <ListTree aria-hidden="true" size={20} strokeWidth={1.75} />
        <span className="bk-toc__name">Contents</span>
        <span className="bk-toc__line">Everything on this page</span>
        <ChevronDown aria-hidden="true" size={20} strokeWidth={1.75} className="bk-toc__chev" />
      </button>
      <nav id={id} aria-label={`Contents of the page on ${name}`} hidden={!open}>
        <ol className="bk-toc__list">
          {parts.map((p) => (
            <li key={p.id}>
              <a href={`#${p.id}`}>{p.h}</a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

export default function BookFront({ books, book }: { books: BibleBook[]; book: BibleBook }) {
  const { data: intro } = useLoad<BookIntro>(`intro-${book.slug}`, () => fetchIntro(book.slug));
  const { data: meta } = useLoad("book-meta", fetchBookMeta);
  const { data: index } = useLoad("notes-index", fetchNotesIndex);
  const { data: act } = useLoad(`act-${book.slug}`, () =>
    Promise.all([fetchStory(), fetchStoryline()]).then(([story, line]) => {
      const a = story.acts.find((x) => x.path.some((r) => r.book === book.slug));
      const l = a && line.find((x) => x.id === a.id);
      return l ? { id: l.id, label: l.act, title: l.title } : null;
    }),
  );
  const { data: related } = useLoad(`book-related-${book.slug}`, () =>
    fetchCatalogue().then((c) => spreadKinds(itemsForPassage(c.items, book.slug), 8)),
  );
  const { data: doctrines } = useLoad("doctrines", fetchDoctrines);
  // The narrated films on this book (lib/bookFilms.ts: read from the passage index, never typed here).
  const { data: filmsBy } = useLoad("book-films", loadBookFilms);
  const onBook = filmsBy?.[book.slug]?.films.length ?? 0;
  const titles = index?.titles[book.slug] ?? [];
  const testament = book.testament === "OT" ? "The Old Testament" : "The New Testament";
  const teaching = intro?.teaching;
  const hasMore = !!(intro && (teaching || intro.text || intro.reception || intro.furtherReading?.length));
  // The page's parts in the order they are drawn below, each named by its own heading.
  const parts = [
    { id: "glance", h: `${book.name} at a glance` },
    ...(onBook > 0 ? [{ id: "bk-films", h: `Films on ${book.name}` }] : []),
    ...(teaching
      ? [{ id: "learn", h: `${book.name}, taught from the start` }, ...teachingContents(teaching)]
      : intro
        ? [
            { id: "bk-what", h: "What this book is" },
            { id: "who", h: "Who wrote it" },
            { id: "when", h: "When" },
            { id: "bk-story", h: "Where it sits in the story" },
            { id: "bk-themes", h: "Themes to follow" },
          ]
        : []),
    ...(intro ? [{ id: "bk-start", h: "Chapters to start with" }] : []),
    ...(hasMore ? [{ id: "bk-further", h: "Going further" }] : []),
    ...(related && related.length > 0 ? [{ id: "bk-related", h: `${book.name} on LiveWell` }] : []),
  ];

  return (
    <>
      {intro ? (
        <SEOMeta title={`${book.name}: Introduction, Outline, and Study Notes`} description={intro.tagline} url={`https://www.livewellbyjamesbell.co/study/bible/${book.slug}`} />
      ) : (
        <SEOMeta title={`${book.name}: Study Notes, Hebrew and Greek`} description={`Every chapter of ${book.name} with study notes and the original language beneath every word.`} url={`https://www.livewellbyjamesbell.co/study/bible/${book.slug}`} />
      )}
      {/* Held on a first load until the drawing's data has arrived (lib/prerender-hold.ts). */}
      {(intro === undefined || act === undefined || meta === undefined) && <span hidden data-lw-loading />}

      <PageHead door="The Study Bible" doorHref="/study/bible" title={book.name} line={intro?.tagline} plate="book" className="bk-head">
        <p className="bk-facts">
          <span>{testament}</span>
          {act && (
            <span>
              In the story: <Link href={`/study/bible/story/${act.id}`}>{act.label}, {act.title}</Link>
            </span>
          )}
        </p>
      </PageHead>

      <section id="chapters" className="bk-chapters" aria-labelledby="bk-chapters-title">
        <div className="home-wrap">
          <h2 id="bk-chapters-title" className="bk-h2">
            {book.chapters === 1 ? "Read it" : `The ${book.chapters} chapters`}
          </h2>
          <ol className="bk-tiles" aria-label={`Chapters of ${book.name}`}>
            {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => {
              const title = titles[n - 1];
              return (
                <li key={n}>
                  <Link href={chapterHref(book.slug, n)} aria-label={`${book.name} chapter ${n}${title ? `: ${title}` : ""}`} title={title ?? undefined}>
                    {n}
                  </Link>
                </li>
              );
            })}
          </ol>
          <PageContents name={book.name} parts={parts} />
        </div>
      </section>

      <div id="glance" className="bk-anchor">
        <BookGlance books={books} book={book} intro={intro ?? null} meta={meta ?? null} />
      </div>

      {/* The Bible Explorer's film for this book, if one is made: offered from
          the film's own data (its "book"), never from a list here. It sits
          below the chapters, so its late arrival moves nothing in the first
          screen. */}
      <div className="home-wrap" style={{ paddingInline: "var(--gutter)" }}>
        <FilmsHere path={`/study/bible/${book.slug}`} />
        {/* "Films on John": one line into the film library, with this book chosen (/study/films?book=john). */}
        {onBook > 0 && (
          <p className="bk-films bk-anchor no-print" id="bk-films">
            <Link href={`/study/films?book=${book.slug}`}>
              <Clapperboard aria-hidden="true" size={22} strokeWidth={1.75} />
              <span className="bk-films__name">Films on {book.name}</span>
              <span className="bk-films__line">
                {onBook === 1 ? "1 short film" : `${onBook} short films`} in the film library, each with its words written under it
              </span>
              <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} className="bk-films__go" />
            </Link>
          </p>
        )}
      </div>

      {intro && teaching && <BookTeaching book={book} teaching={teaching} />}

      {intro && (
        <>
          {!teaching && (
            <>
            <Band tone="warm" id="bk-what">
              <H2>What this book is</H2>
              <Prose text={intro.overview} />
            </Band>
            <Band>
              <div className="bk-grid">
                <div id="who" className="bk-anchor">
                  <H3>Who wrote it</H3>
                  <Prose text={intro.author} size={16} />
                </div>
                <div id="when" className="bk-anchor">
                  <H3>When</H3>
                  <Prose text={intro.date} size={16} />
                </div>
                <div>
                  <H3>The world it was written in</H3>
                  <Prose text={intro.setting} size={16} />
                </div>
                <div>
                  <H3>Why it was written</H3>
                  <Prose text={intro.purpose} size={16} />
                </div>
              </div>
            </Band>
            <Band tone="warm" id="bk-story">
              <H2>Where it sits in the story</H2>
              <Prose text={intro.story} />
              <div style={{ height: "var(--s-4)" }} />
              <H2>{book.testament === "OT" ? "How it points to Christ" : "What it shows of Christ"}</H2>
              <Prose text={intro.christ} />
            </Band>
            <Band id="bk-themes">
              <H2>Themes to follow</H2>
              <ul className="bk-themes">
                {intro.themes.map((t, i) => (
                  <li key={t.title}>
                    <span className="bk-themes__n" aria-hidden="true">
                      {i + 1}
                    </span>
                    <H3>{t.title}</H3>
                    <p>{t.body}</p>
                  </li>
                ))}
              </ul>
            </Band>
            </>
          )}
          <Band tone="warm" id="bk-start">
            <H2>Chapters to start with</H2>
            <ul className="bk-keys">
              {intro.keyChapters.map((k) => (
                <li key={k.ch}>
                  <Link href={chapterHref(book.slug, k.ch)} className="bk-keys__ch">
                    {book.name} {k.ch}
                  </Link>
                  <span>{k.why}</span>
                </li>
              ))}
            </ul>
            {!teaching && (
              <>
                <H2>How to read it well</H2>
                <Prose text={intro.reading} />
              </>
            )}
            {intro.doctrines.length > 0 && (
              <>
                <div style={{ ...kicker, margin: "var(--s-4) 0 10px" }}>Doctrines it teaches</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {intro.doctrines.map((d) => (
                    <Pill key={d} href={`/study/bible/doctrines/${d}`}>
                      {doctrines?.find((x) => x.id === d)?.name ?? d}
                    </Pill>
                  ))}
                </div>
              </>
            )}
          </Band>
          {hasMore && (
            <Band id="bk-further">
              <H2>Going further</H2>
              <div className="bk-mores">
                {teaching && (
                  <More title={`The fuller introduction to ${book.name}`}>
                    {(
                      [
                        ["What this book is", intro.overview],
                        ["Who wrote it", intro.author],
                        ["When", intro.date],
                        ["The world it was written in", intro.setting],
                        ["Why it was written", intro.purpose],
                        ["Where it sits in the story", intro.story],
                        [book.testament === "OT" ? "How it points to Christ" : "What it shows of Christ", intro.christ],
                        ["How to read it well", intro.reading],
                      ] as const
                    ).map(([h, text]) => (
                      <div key={h}>
                        <H3>{h}</H3>
                        <Prose text={text} size={16} />
                      </div>
                    ))}
                    <H3>Themes to follow</H3>
                    {intro.themes.map((t) => (
                      <p key={t.title} className="bk-more__theme">
                        <strong>{t.title}.</strong> {t.body}
                      </p>
                    ))}
                  </More>
                )}
                {intro.text && (
                  <More title={`The text of ${book.name}`}>
                    <Prose text={intro.text} />
                  </More>
                )}
                {intro.reception && (
                  <More title={`How ${book.name} has been read`}>
                    <Prose text={intro.reception} />
                  </More>
                )}
                {intro.furtherReading && intro.furtherReading.length > 0 && (
                  <More title="Further reading">
                    {(
                      [
                        ["first", "To start with"],
                        ["pastor", "For the pastor's shelf"],
                        ["scholar", "For deeper study"],
                      ] as const
                    ).map(([tier, label]) => {
                      const list = intro.furtherReading!.filter((r) => r.tier === tier);
                      if (list.length === 0) return null;
                      return (
                        <div key={tier} style={{ marginBottom: "var(--s-3)" }}>
                          <div style={{ ...kicker, marginBottom: "8px" }}>{label}</div>
                          <ul className="bk-reading">
                            {list.map((r) => (
                              <li key={`${r.author}|${r.title}`}>
                                {r.author}, <i>{r.title}</i>
                                {r.series ? ` (${r.series}${r.year ? `, ${r.year}` : ""})` : r.year ? ` (${r.year})` : ""}. <span>{r.note}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </More>
                )}
              </div>
            </Band>
          )}
        </>
      )}

      {related && related.length > 0 && (
        <Band tone={hasMore || !intro ? "warm" : "bone"} id="bk-related">
          <H2>{book.name} on LiveWell</H2>
          <RelatedList items={related} />
        </Band>
      )}
    </>
  );
}
