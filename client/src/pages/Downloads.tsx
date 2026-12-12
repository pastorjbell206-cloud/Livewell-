/**
 * /downloads — every downloadable file on the site, on one shelf.
 *
 * Reads the Library catalogue (/catalogue/index.json, built on every deploy by
 * scripts/build-catalogue.mjs), so the shelf lists exactly what the Library
 * lists and neither can drift: the free Hard Issues booklets (PDF + EPUB), a
 * leader's guide and participant handout for every study, a printable for
 * every Reading Scripture in Context guide, the Find Help printables, the
 * plan booklets, Bible reading plans, worksheets, workbooks, and card sets,
 * each with its file size once the deploy has built it.
 *
 * The page opens on the bookshelf: his books, the hard-question books and the
 * booklets for church leaders, each with its drawn cover (lib/covers.ts), its
 * subtitle, one line on what it is, its length, and its download. (The older
 * ebooks stay off the site: James, 2026-11-18, "Keep them off for now".) That
 * list is lib/shelfItems.ts, from data/ebooks.ts and data/booklets.ts, read
 * directly so it paints at once; the catalogue's Book and Booklet rows are
 * left out below so nothing shows twice.
 *
 * SUGGESTED GIFTS (James, 2026-11-22). While giving is open, each download
 * shows its suggested gift and raises the gift sheet once
 * (components/DownloadGiftHost.tsx). While giving is held the page reads and
 * behaves as it did: every file a plain, free download.
 */
import { startTransition, useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { BookMarked, CalendarDays, FileText, House, Layers, Library, LifeBuoy, Map as MapIcon, Milestone, NotebookPen, PenLine, Search, Signpost, Users, type LucideIcon } from "lucide-react";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import InnerHead from "@/components/art/InnerHead";
import SectionHead from "@/components/art/SectionHead";
import { LoadFailed } from "@/components/LoadFailed";
import { fetchCatalogue, formatBytes, kindRank, type Catalogue, type CatalogueFile, type CatalogueItem } from "@/lib/catalogue";
import { SendButton } from "@/components/TakeItWithYou";
import BookCard from "@/components/BookCard";
import { kindCover } from "@/lib/covers";
import { useGivingOpen } from "@/lib/downloadGift";
import { ADVICE_LINE, GIVING, SUPPORT_PATH, SUPPORT_ROOM } from "@/lib/giving";
import ITEMS from "@shared/download-items.json";
import { SHELF_GROUPS, SHELF_ITEMS } from "@/lib/shelfItems";
import { asksForGift, downloadIdForHref, formatUsd, suggestedCents } from "@shared/downloads";
import { hasWordStarts, queryWords } from "@/lib/siteSearch";


/** Section copy for each kind that carries files; wording from the pages that own them. */
const SHELVES: Record<string, { label: string; blurb: string }> = {
  Booklet: {
    label: "The Hard Issues booklets",
    blurb: "Booklets for elders and church leaders on governing the local church. Each as a PDF and an EPUB.",
  },
  "Study guide": {
    label: "Study guides and curriculum",
    blurb: "Every study ships two printables: a leader's guide with the full teaching and the reasoning behind each question, and a participant handout for the room.",
  },
  "Care page": {
    label: "Find Help printables",
    blurb: "For every care page: a one-page guide, prayer cards, Scripture cards, and a worksheet for the week, in US Letter and A4.",
  },
  "Care plan": {
    label: "Eight-week plans, as booklets",
    blurb: "Every care plan printed as a booklet, one week to a page with room to write, in US Letter and A4.",
  },
  Worksheet: {
    label: "Worksheets to print",
    blurb: "Pages for the work that happens on paper: a worry log, a weekly prayer list, a month of prayer journal pages, a rule of life, a budget, a grief journal page, a plan for the first holidays after a loss, a conversation guide for couples, and, for church leaders, a referral list and a first response for when someone says they are not safe at home.",
  },
  Workbook: {
    label: "Workbooks",
    blurb: "Longer printables for a couple or a small group to work through over several sessions, with Scripture printed in full and room for each person to write.",
  },
  "Card set": {
    label: "Cards to cut and keep",
    blurb: "Scripture to carry, one verse for each hard place, and cards for the family table, each passage in full from the Berean Standard Bible.",
  },
  "Reading plan": {
    label: "Bible reading plans",
    blurb: "From a month in the Psalms to the whole Bible in a year, each day balanced by length, to print and keep in your Bible.",
  },
  Family: {
    label: "For families",
    blurb: "The Thanksgiving, Advent, and Holy Week family devotions as printable booklets, one day to a page.",
  },
  "Reading path": {
    label: "Reading paths",
    blurb: "A short list of study guides in the order to take them, for a skeptic, for doubt, for a marriage, and for parents. Two pages each.",
  },
  "Context guide": {
    label: "Reading Scripture in context",
    blurb: "The historical and cultural background a passage assumes you already know. One printable per guide.",
  },
};

/** An icon for each shelf, by its id. */
const KIND_ICON: Record<string, LucideIcon> = {
  booklet: BookMarked,
  "study-guide": Users,
  "care-page": LifeBuoy,
  "care-plan": Milestone,
  worksheet: PenLine,
  workbook: NotebookPen,
  "card-set": Layers,
  "reading-plan": CalendarDays,
  family: House,
  "context-guide": MapIcon,
  "reading-path": Signpost,
  books: Library,
  ebooks: BookMarked,
};

/** The bookshelf, shelf by shelf; the church leaders' booklets go last. */
const EBOOK_SHELVES = SHELF_GROUPS.map((g) => ({ id: `ebooks-${g.id}`, label: g.label, line: g.line, books: SHELF_ITEMS.filter((b) => b.group === g.id) })).filter((g) => g.books.length > 0);
const EBOOK_COUNT = SHELF_ITEMS.length;
/** The first shelf stands at the top of the page (and in the prerendered HTML); the others follow the finder. */
const [FIRST_SHELF, ...MORE_SHELVES] = EBOOK_SHELVES;
const SHELF_LABEL = new Map(SHELF_GROUPS.map((g) => [g.id, g.label]));

/**
 * The four reading paths (client/public/reading-paths/index.json), which the
 * catalogue does not list: named from shared/download-items.json, each one
 * file at /downloads/reading-paths/<slug>.pdf with its page at
 * /reading-paths/<slug>. Until 2026-12-01 they were on no shelf.
 */
const READING_PATH_ROWS: CatalogueItem[] = Object.entries(ITEMS as Record<string, string>)
  .filter(([id]) => id.startsWith("reading-path:"))
  .map(([id, title]) => {
    const slug = id.slice(id.indexOf(":") + 1);
    return { kind: "Reading path", title, summary: "Study guides in the order to take them, with a line on why each one comes where it does.", href: `/reading-paths/${slug}`, files: [{ label: "PDF", href: `/downloads/reading-paths/${slug}.pdf` }] };
  });

/** The download a catalogue row's files belong to, and the card for its kind. */
function rowDownload(files: CatalogueFile[] | undefined) {
  const id = files?.[0] ? downloadIdForHref(files[0].href) : null;
  return { id, thumb: id ? kindCover(id.slice(0, id.indexOf(":"))) : null };
}

/** A shelf with more rows than FOLD_OVER shows FOLD_SHOW of them until it is opened. */
const FOLD_OVER = 8;
const FOLD_SHOW = 6;

/** Shown on this page as ebooks, so left out of the catalogue's shelves. */
const SHOWN_AS_EBOOKS = new Set(["Book", "Booklet", "Ebook"]);

const idFor = (kind: string) => kind.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * A card's files, one line per document: "One-page guide (Letter)" and
 * "One-page guide (A4)" become "One-page guide: Letter · A4". Files with no
 * paper size in the label (a leader's guide, a PDF and an EPUB) share a line.
 */
export function fileLines(files: CatalogueFile[]): { name: string; files: { label: string; file: CatalogueFile }[] }[] {
  const lines: { name: string; files: { label: string; file: CatalogueFile }[] }[] = [];
  for (const file of files) {
    const m = file.label.match(/^(.*\S)\s*\((Letter|A4)\)$/);
    const name = m ? m[1] : "";
    const label = m ? m[2] : file.label;
    const line = lines.find((l) => l.name === name);
    if (line) line.files.push({ label, file });
    else lines.push({ name, files: [{ label, file }] });
  }
  return lines;
}

/** One shelf of books: its name and count, its line, its cards. */
function BookShelf({ shelf, eager = false }: { shelf: (typeof EBOOK_SHELVES)[number]; eager?: boolean }) {
  return (
    <div id={shelf.id} style={{ marginBottom: "var(--s-5)", scrollMarginTop: "80px" }}>
      <h3 className="eyebrow" style={{ color: "var(--mustard-text)", margin: "0 0 6px" }}>
        {shelf.label} <span style={{ color: "var(--ink-muted)" }}>· {shelf.books.length}</span>
      </h3>
      <p style={{ fontFamily: "var(--U)", fontSize: "15px", color: "var(--ink-muted)", margin: "0 0 var(--s-2)" }}>{shelf.line}</p>
      <ul className="bk-shelf">
        {shelf.books.map((b) => (
          <li key={b.folder}>
            <BookCard item={b} headingLevel={4} eager={eager} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Downloads() {
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [query, setQuery] = useState("");
  // A long shelf shows its first few; "Show all" opens it. A search shows every match.
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set());
  const giving = useGivingOpen();

  useEffect(() => {
    let stale = false;
    // As a transition, so React renders the shelves (some 8,000 elements) in
    // slices the browser can answer between. Set plainly, they were one task
    // of 120 to 140 ms on a desktop machine, four times that on a phone.
    fetchCatalogue()
      .then((c) => { if (!stale) startTransition(() => setCatalogue(c)); })
      .catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [nonce]);

  const shelves = useMemo(() => {
    const byKind = new Map<string, CatalogueItem[]>();
    for (const it of catalogue ? [...catalogue.items, ...READING_PATH_ROWS] : []) {
      if (SHOWN_AS_EBOOKS.has(it.kind)) continue;
      if (!it.files?.length) continue;
      byKind.set(it.kind, [...(byKind.get(it.kind) ?? []), it]);
    }
    return Array.from(byKind.entries())
      .sort((a, b) => kindRank(a[0]) - kindRank(b[0]))
      .map(([kind, rows]) => ({
        id: idFor(kind),
        label: SHELVES[kind]?.label ?? kind,
        blurb: SHELVES[kind]?.blurb ?? "",
        rows: [...rows].sort((a, b) => a.title.localeCompare(b.title)),
      }));
  }, [catalogue]);

  // Find a printable: every word of the query in the item, its shelf, or its file names.
  const words = queryWords(query);
  const q = query.trim();
  const visible = useMemo(() => {
    const words = queryWords(q);
    return words.length
        ? shelves
            .map((s) => ({
              ...s,
              rows: s.rows.filter((r) => {
                return hasWordStarts(`${r.title} ${r.summary ?? ""} ${s.label} ${(r.files ?? []).map((f) => f.label).join(" ")}`, words);
              }),
            }))
            .filter((s) => s.rows.length)
        : shelves;
  }, [shelves, q]);
  // The books and booklets answer the same search, by title, subtitle, line and shelf.
  const bookMatches = useMemo(() => {
    const words = queryWords(q);
    return words.length ? SHELF_ITEMS.filter((b) => hasWordStarts(`${b.title} ${b.subtitle} ${b.line} ${SHELF_LABEL.get(b.group) ?? ""} book booklet ebook`, words)) : [];
  }, [q]);
  const matchCount = bookMatches.length + visible.reduce((n, s) => n + s.rows.length, 0);

  const fileCount = shelves.reduce((n, s) => n + s.rows.reduce((m, r) => m + (r.files?.length ?? 0), 0), 0);
  // Before the list arrives the shelves are named from SHELVES (counts follow),
  // so the cards hold their place and nothing below them moves.
  const bookCards: { id: string; label: string; n: number | null }[] = EBOOK_SHELVES.map((s) => ({ id: s.id, label: s.label, n: s.books.length }));
  const jump: { id: string; label: string; n: number | null }[] = catalogue
    ? [...bookCards, ...shelves.map((s) => ({ id: s.id, label: s.label, n: s.rows.length }))]
    : failed
      ? bookCards
      : [
          ...bookCards,
          ...Object.keys(SHELVES)
            .filter((k) => !SHOWN_AS_EBOOKS.has(k))
            .sort((a, b) => kindRank(a) - kindRank(b))
            .map((k) => ({ id: idFor(k), label: SHELVES[k].label, n: null })),
        ];

  return (
    <Layout>
      <SEOMeta
        title="Printable Bible Study Guides and PDFs"
        description="Every printable in one place: study guides, Find Help guides and worksheets, plan booklets, Bible reading plans, workbooks, and Scripture cards."
        url="https://www.livewellbyjamesbell.co/downloads"
      />

      <InnerHead path="/downloads" title="Downloads" line="Every printable, in one place" plate="jars">
        <p className="pg-head__lede">
          {giving
            ? fileCount > 0
              ? `${EBOOK_COUNT} books and booklets and ${fileCount} files. Nothing is gated. Print them, hand them out, teach from them.`
              : "Books, study guides, Find Help printables, plan booklets, and more. Nothing is gated."
            : fileCount > 0
              ? `${EBOOK_COUNT} ebooks and ${fileCount} files, free, nothing gated. Print them, hand them out, teach from them.`
              : "Study guides, Find Help printables, plan booklets, and more. Free, and nothing is gated."}
        </p>
      </InnerHead>

      {/* FIRST: the bookshelf. */}
      <section id="ebooks" className="home-sec home-sec--warm" aria-labelledby="dl-ebooks-title" style={{ scrollMarginTop: "80px" }}>
        <div className="home-wrap">
          <SectionHead icon={BookMarked} label={giving ? `${EBOOK_COUNT} books and booklets` : `${EBOOK_COUNT} ebooks, all free`} title={giving ? "Books and booklets" : "Free ebooks"} id="dl-ebooks-title" />
          {giving ? (
            <>
              <p className="bk-note" style={{ marginBottom: "4px" }}>
                Each download carries a suggested gift. You can change the amount or skip it: no account, and no one is turned away. {GIVING.recipientLine} {GIVING.taxLine} {ADVICE_LINE} The PDF reads anywhere; the EPUB is for e-readers.
              </p>
              <p className="bk-note">
                <Link href={SUPPORT_PATH} className="btn--text">
                  {SUPPORT_ROOM.name}
                </Link>
              </p>
            </>
          ) : (
            <p className="bk-note">Every ebook on the site is free to download. No email, no checkout. The PDF reads anywhere; the EPUB is for e-readers.</p>
          )}
          <BookShelf shelf={FIRST_SHELF} eager />
          <p className="bk-note" style={{ marginBottom: 0 }}>
            More books, further down:{" "}
            {MORE_SHELVES.map((m, i) => (
              <span key={m.id}>
                {i > 0 && <span aria-hidden="true"> · </span>}
                <a href={`#${m.id}`} className="btn--text">
                  {m.label} ({m.books.length})
                </a>
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* THEN: find a book or a printable. */}
      <section className="home-sec home-sec--dark lw-band-tight" aria-labelledby="dl-find-title">
        <div className="home-wrap">
          <SectionHead dark icon={Search} label={giving ? "Nothing gated" : "Free, nothing gated"} title="What are you looking for?" id="dl-find-title" />
          <div className="lw-find" role="search">
            <label htmlFor="dl-find" className="lw-find__label">
              Find a book or a printable
            </label>
            <div className="lw-find__field">
              <Search size={20} strokeWidth={1.75} aria-hidden="true" />
              <input id="dl-find" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try: grief, marriage, elders" autoComplete="off" />
            </div>
          </div>
          <p className="lw-find__status">
            Tap a file to open it; your phone's viewer can save or print it. In the US, choose Letter; most other countries use A4.
          </p>
        </div>
      </section>

      {/* The shelves, as cards, before the long lists. */}
      {jump.length > 1 && !words.length && (
        <nav aria-labelledby="dl-shelves-title" className="home-sec home-sec--warm">
          <div className="home-wrap">
            <SectionHead icon={Library} label={catalogue ? `${jump.length} shelves` : "The shelves"} title="Pick a shelf." id="dl-shelves-title" />
            <ul className="lw-index">
              {jump.map((j) => {
                const Icon = KIND_ICON[j.id] ?? (j.id.startsWith("ebooks-") ? BookMarked : FileText);
                return (
                  <li key={j.id}>
                    <a href={`#${j.id}`} className="lw-index__card">
                      <span className="lw-tile__icon" aria-hidden="true">
                        <Icon size={22} strokeWidth={1.75} />
                      </span>
                      <span className="lw-index__text">
                        <span className="lw-index__name">{j.label}</span>
                        <span className="lw-index__meta">{j.n === null ? "\u00a0" : `${j.n} ${j.n === 1 ? "item" : "items"}`}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      )}

      <section className="home-sec">
        <div className="home-wrap" id="downloads-top">
          {/* Always on the page, so a screen reader hears each new count. */}
          <p role="status" style={{ fontFamily: "var(--U)", fontSize: "15px", color: "var(--ink-muted)", margin: words.length > 0 && catalogue ? "0 0 var(--s-4)" : 0 }}>
            {words.length > 0 && catalogue
              ? matchCount
                ? `${matchCount} ${matchCount === 1 ? "download matches" : "downloads match"} "${query.trim()}".`
                : <>Nothing here matches "{query.trim()}". Try another word, or <Link href={`/search?q=${encodeURIComponent(query.trim())}`} style={{ color: "var(--mustard-text)", fontWeight: 600 }}>search the whole site</Link>.</>
              : null}
          </p>
          {failed && !catalogue && (
            <LoadFailed
              what="The download list"
              onRetry={() => { setFailed(false); setNonce((n) => n + 1); }}
              backHref="/studyguides"
              backLabel="Read the study guides online"
            />
          )}
          {!failed && !catalogue && (
            <p role="status" style={{ fontFamily: "var(--B)", fontSize: "15px", color: "var(--ink-muted)" }}>Gathering the files…</p>
          )}

          {words.length > 0 && bookMatches.length > 0 && (
            <div style={{ marginBottom: "var(--s-7)" }}>
              <SectionHead icon={BookMarked} label={`${bookMatches.length} ${bookMatches.length === 1 ? "item" : "items"}`} title="Books and booklets" id="dl-book-matches-title" />
              <ul className="bk-shelf">
                {bookMatches.map((b) => (
                  <li key={b.folder}>
                    <BookCard item={b} headingLevel={3} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!words.length && MORE_SHELVES.map((shelf) => <BookShelf key={shelf.id} shelf={shelf} />)}

          {visible.map((s) => {
            const folded = !words.length && s.rows.length > FOLD_OVER && !opened.has(s.id);
            const rows = folded ? s.rows.slice(0, FOLD_SHOW) : s.rows;
            return (
            <div key={s.id} id={s.id} style={{ marginBottom: "var(--s-7)", scrollMarginTop: "80px" }}>
              <SectionHead icon={KIND_ICON[s.id] ?? FileText} label={`${s.rows.length} ${s.rows.length === 1 ? "item" : "items"}`} title={s.label} id={`${s.id}-title`} />
              {s.blurb && (
                <p style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.7, color: "var(--ink-muted)", maxWidth: "64ch", marginBottom: "var(--s-5)" }}>
                  {s.blurb}
                </p>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(340px, 100%), 1fr))", gap: "12px" }}>
                {rows.map((r) => {
                  const { id, thumb } = rowDownload(r.files);
                  return (
                  <div key={`${r.href}|${r.title}`} className="pr-card" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                    {thumb ? <img className="pr-thumb" src={thumb.small ?? thumb.src} srcSet={thumb.small ? `${thumb.small} 112w, ${thumb.src} 400w` : undefined} sizes={thumb.small ? "56px" : undefined} alt="" width={thumb.width} height={thumb.height} loading="lazy" decoding="async" /> : <span />}
                    <div>
                    <h3 className="pr-title">{r.title}</h3>
                    {r.summary && <p className="pr-line">{r.summary}</p>}
                    {fileLines(r.files ?? []).map((line) => (
                      <div key={line.name || "files"} className="pr-files" style={{ fontFamily: "var(--U)", fontSize: "14px", color: "var(--ink-muted)", lineHeight: 1.4 }}>
                        {line.name && <span style={{ marginRight: "8px" }}>{line.name}:</span>}
                        {line.files.map(({ label, file }, i) => (
                          <span key={file.href}>
                            {i > 0 && <span aria-hidden className="pr-sep" style={{ margin: "0 8px" }}>·</span>}
                            {/* Opens in the browser's viewer (which can save, share, or print it) instead of forcing a download. */}
                            <a
                              href={file.href}
                              target="_blank"
                              rel="noopener"
                              aria-label={`${r.title}: ${line.name ? `${line.name}, ` : ""}${label}`}
                              style={{
                                display: "inline-flex", alignItems: "center", gap: "5px", minHeight: "44px", minWidth: "44px",
                                fontSize: "14px", fontWeight: 600,
                                color: "var(--mustard-text)", textDecoration: "none",
                              }}
                            >
                              <FileText size={13} aria-hidden />
                              <span style={{ borderBottom: "1px solid var(--mustard)" }}>{label}</span>
                              {file.bytes ? <span style={{ fontWeight: 400, color: "var(--ink-muted)" }}>{formatBytes(file.bytes)}</span> : null}
                            </a>
                          </span>
                        ))}
                      </div>
                    ))}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", marginTop: "6px" }}>
                      {r.kind !== "Booklet" ? (
                        <Link href={r.href} style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", fontFamily: "var(--U)", fontSize: "14px", color: "var(--ink-muted)" }}>
                          {r.kind === "Worksheet" || r.kind === "Workbook" || r.kind === "Card set" ? "The page it goes with" : "Read online"}
                        </Link>
                      ) : <span />}
                      {r.files?.[0] && <SendButton title={r.title} href={r.files[0].href} summary={giving ? `${r.title}, from LiveWell` : `${r.title}, free from LiveWell`} />}
                    </div>
                    {giving && id && asksForGift(id) && <p className="pr-gift">Suggested gift: {formatUsd(suggestedCents(id))}</p>}
                    </div>
                  </div>
                  );
                })}
              </div>
              {folded && (
                <p style={{ marginTop: "var(--s-3)" }}>
                  <button type="button" className="btn btn--quiet" aria-expanded="false" onClick={() => setOpened((o) => new Set(o).add(s.id))}>
                    Show all {s.rows.length}
                    <span className="sr-only"> in {s.label}</span>
                  </button>
                </p>
              )}
              {!words.length && (
                <p style={{ marginTop: "var(--s-3)" }}>
                  <a href="#dl-shelves-title" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", fontFamily: "var(--U)", fontSize: "14px", fontWeight: 600, color: "var(--mustard-text)" }}>Back to the shelves</a>
                </p>
              )}
            </div>
            );
          })}

        </div>
      </section>
    </Layout>
  );
}
