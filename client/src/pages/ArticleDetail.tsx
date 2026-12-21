/**
 * ArticleDetail — single article page.
 *
 * Architectural notes:
 * - Fetches the post by slug (was: full listPublished + .find())
 * - Related articles uses the relatedArticles router
 * - Emits Article schema + Open Graph via SEOMeta (React 19 head JSX)
 * - The body is one centered reading column (var(--w-read)) set in the
 *   reading face (--font-reading); its size is the --fs-read token scaled by
 *   the reader's own choice (--read-scale)
 * - The head is the title block alone. Two controls sit above the body:
 *   Listen (the device's own voice) and "Aa" (text size and Focus). One row
 *   follows the essay: Save (My Library, lib/library, the one save store),
 *   Share (Copy link, Facebook, Cite, Send to my phone, the three notes, the
 *   group guide) and Print. Focus mode keeps every action reachable
 * - Printing gives the title, byline, and text; the rest is .no-print
 * - The essay's first sentence is on the first screen of a phone (U04): a
 *   16px gutter and tighter air (.essay-* in index.css), the contents line
 *   closed on every screen, and no art before the text. A real cover sits
 *   after the opening section; generated art is not drawn.
 * - Crossway's notice follows an essay that quotes the ESV (lib/esv)
 */
import { useDeferredValue, useEffect, useId, useRef, useState } from "react";
import { scrollBehavior } from "@/lib/motion";
import { createPortal } from "react-dom";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { DISCUSSION_GUIDES } from "@/data/discussion-guides";
import { Markdown } from "@/components/Markdown";
import { recordReadEvent } from "@/components/ReadDepthBeacon";
import { Bookmark, BookmarkCheck, BookOpen, ChevronDown, Printer, Share2 } from "lucide-react";

import Layout from "@/components/Layout";
import { InShortFor } from "@/components/InShortBox";
import { answerBoxFor } from "@/data/answerBoxes";
import { SAVE_FAILED, SendButton, takeButton } from "@/components/TakeItWithYou";
import { libraryPath, removeFromLibrary, saveToLibrary, useLibrary } from "@/lib/library";
import { smartQuotes } from "@/lib/smartQuotes";
import { ListenButton } from "@/components/ListenButton";
import { TextSize, useTextSize } from "@/components/TextSize";
import { shareTrigger } from "@/components/AudienceShare";
import { LoadFailed } from "@/components/LoadFailed";
import PageEndNav from "@/components/PageEndNav";
import ReadingProgressBar from "@/components/ReadingProgressBar";
import { SEOMeta, getArticleSchema, getBreadcrumbSchema } from "@/components/SEOMeta";
import { EssayShare } from "@/components/EssayShare";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { CitationCopy } from "@/components/CitationCopy";
import { AudienceShare } from "@/components/AudienceShare";
import { NextEssay } from "@/components/RelatedEssays";
import { trpc } from "@/lib/trpc";
import { pillarToTrack } from "@/lib/taxonomy";
import { ESV_NOTICE, owesEsvNotice } from "@/lib/esv";
import {
  cleanExcerpt,
  essayDate,
  essayVisibility,
  isEssayOverride,
  nearestSection,
  overrideMeta,
  overrideUrl,
  sectionBySlug,
  sectionHref,
  shelfEntry,
} from "@/lib/shelf";
import { fetchJson } from "@/lib/fetch-json";
import { RetiredEssayNotice } from "@/components/RetiredEssayNotice";
import { articleUrl, OG_DEFAULT_IMAGE, SITE_URL } from "@/lib/site";
import { trackEssayComplete, trackPathStep } from "@/lib/telemetry";
import { markEssayRead } from "@/lib/readProgress";
import { readStoredJSON, writeStoredJSON } from "@/lib/storage";
import { copyToClipboard } from "@/lib/clipboard";
import { normalizeEssayBody, opensWithProse, stripDuplicateTitle } from "@/lib/html-body";

/**
 * Per-slug byline overrides. Every essay not listed here is authored by
 * James Bell (the default). Susanna Bell's essays open the platform's
 * motherhood/womanhood lane.
 */
const ARTICLE_AUTHORS: Record<string, string> = {
  "the-work-nobody-watches": "Susanna Bell",
  "the-womanhood-they-preached-was-small": "Susanna Bell",
};

/**
 * What a shared quotation carries: the words, then the essay they were met in
 * and the site. Never a byline. A block quote in an essay is as often
 * Scripture or another writer as James, so signing it "James Bell" would put
 * words in his mouth (or put his name on Paul's). The link travels separately.
 */
export function quoteShareText(quote: string, essayTitle: string): string {
  let words = quote.replace(/\s+/g, " ").trim();
  // A quotation already set in quotation marks keeps one pair, not two.
  const wrapped = /^["“](.*)["”]$/.exec(words);
  if (wrapped) words = wrapped[1].trim();
  return `“${words}”\n\nFrom "${essayTitle}" on LiveWell`;
}

/**
 * Hand a quotation to the phone's share sheet, or copy it with the link where
 * there is no share sheet (or it fails). A reader who closes the sheet has
 * chosen not to share: nothing is copied behind their back.
 */
async function shareQuote(title: string, text: string, url: string): Promise<"shared" | "cancelled" | "copied" | "failed"> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (e) {
      if ((e as { name?: string } | null)?.name === "AbortError") return "cancelled";
      // Anything else (no permission, unsupported data): copy instead.
    }
  }
  return (await copyToClipboard(`${text}\n${url}`)) ? "copied" : "failed";
}

/**
 * ShareableQuote — every blockquote in an essay renders as a pull-quote the
 * reader can lift and share. Reads its own rendered text (so it survives
 * whatever markup the Markdown renderer puts inside), then hands it to the
 * native share sheet, or copies it with the essay's title and link.
 */
function ShareableQuote({
  children,
  shareTitle,
  shareUrl,
}: {
  children?: React.ReactNode;
  shareTitle: string;
  shareUrl: string;
}) {
  const textRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"" | "copied" | "failed">("");

  const onShare = async () => {
    const quote = textRef.current?.textContent?.trim() ?? "";
    if (!quote) return;
    const result = await shareQuote(shareTitle, quoteShareText(quote, shareTitle), shareUrl);
    setState(result === "copied" || result === "failed" ? result : "");
  };

  return (
    <blockquote className="quote-share">
      <div className="quote-share__text" ref={textRef}>
        {children}
      </div>
      <button
        type="button"
        className="quote-share__btn no-print"
        onClick={onShare}
        aria-live="polite"
        style={{ minHeight: "44px" }}
      >
        <Share2 size={13} aria-hidden />
        {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Share this quote"}
      </button>
    </blockquote>
  );
}

/**
 * QuoteSelectionShare — Medium-style "share any quote." When the reader
 * highlights text inside the essay body, a small Share button floats above the
 * selection. Desktop only: phones already surface a native selection menu, and
 * a second floating control there would collide with it.
 */
function QuoteSelectionShare({
  title,
  url,
  bodyRef,
}: {
  title: string;
  url: string;
  bodyRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [pop, setPop] = useState<{ text: string; top: number; left: number } | null>(null);
  const [copy, setCopy] = useState<"" | "copied" | "failed">("");

  useEffect(() => {
    const fine =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;

    const update = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) { setPop(null); return; }
      const text = sel.toString().trim();
      const range = sel.getRangeAt(0);
      const within = bodyRef.current && bodyRef.current.contains(range.commonAncestorContainer);
      if (!within || text.length < 12) { setPop(null); return; }
      const rect = range.getBoundingClientRect();
      if (!rect || rect.width === 0) { setPop(null); return; }
      setCopy("");
      setPop({ text, top: rect.top, left: rect.left + rect.width / 2 });
    };
    const hide = () => setPop(null);

    document.addEventListener("mouseup", update);
    document.addEventListener("keyup", update);
    document.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("mouseup", update);
      document.removeEventListener("keyup", update);
      document.removeEventListener("scroll", hide, true);
    };
  }, [bodyRef]);

  if (!pop) return null;

  const share = async () => {
    const result = await shareQuote(title, quoteShareText(pop.text, title), url);
    if (result === "shared" || result === "cancelled") {
      setPop(null);
      return;
    }
    setCopy(result);
    if (result === "copied") setTimeout(() => setPop(null), 1200);
  };

  return createPortal(
    <div className="no-print" style={{ position: "fixed", top: Math.max(8, pop.top - 52), left: pop.left, transform: "translateX(-50%)", zIndex: 1100 }}>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={share}
        aria-live="polite"
        style={{ display: "inline-flex", alignItems: "center", gap: "7px", minHeight: "44px", background: "var(--charcoal)", color: "var(--charcoal-fg)", border: "none", borderRadius: "var(--radius-sm)", padding: "8px 14px", fontFamily: "var(--U)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.04em", cursor: "pointer", boxShadow: "var(--shadow-modal)", whiteSpace: "nowrap" }}
      >
        <Share2 size={13} aria-hidden /> {copy === "copied" ? "Copied" : copy === "failed" ? "Couldn't copy" : "Share quote"}
      </button>
    </div>,
    document.body
  );
}

/**
 * The essay's opening section and the rest: the split falls on the first
 * section heading ("## "). With no heading the whole essay is its opening, and
 * the rest is empty. A body with footnote or link definitions ("[^1]: …",
 * "[ref]: …") is not split, since each half is rendered on its own and a
 * reference must share a document with its definition.
 */
export function splitAtFirstSection(markdown: string): [opening: string, rest: string] {
  if (/^ {0,3}\[[^\]\n]+\]:/m.test(markdown)) return [markdown, ""];
  const heading = /^##\s/m.exec(markdown);
  if (!heading || heading.index === 0) return [markdown, ""];
  return [markdown.slice(0, heading.index), markdown.slice(heading.index)];
}

function slugifyHeading(text: string, index: number) {
  const base = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return base || `section-${index + 1}`;
}

/**
 * TableOfContents: one closed line, "In this essay", for long pieces. It
 * starts closed on every screen, so the essay's first sentence is never
 * pushed down the page by a list of its own headings.
 *
 * Reads the section headings the Markdown renderer put into the body, assigns stable
 * anchor ids, and links to them. Renders nothing on short essays (fewer than
 * three section headings), so the reading experience is untouched where a
 * contents list would only be noise. No layout grid, no right rail: the
 * single-column measure stays exactly as it was.
 */
function TableOfContents({
  bodyRef,
  contentKey,
}: {
  bodyRef: React.RefObject<HTMLDivElement | null>;
  contentKey: string;
}) {
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 1100px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);

  useEffect(() => {
    const root = bodyRef.current;
    if (!root) return;
    const seen = new Set<string>();
    // An empty heading (a stray "##" in an imported body) is not a section.
    const nodes = Array.from(root.querySelectorAll("h2")).filter((node) => node.textContent?.trim());
    const headings = nodes.map((node, i) => {
      const text = node.textContent?.trim() || `Section ${i + 1}`;
      let id = node.id || slugifyHeading(text, i);
      while (seen.has(id)) id = `${id}-${i}`;
      seen.add(id);
      node.id = id;
      node.style.scrollMarginTop = "96px";
      return { id, text };
    });
    setItems(headings);
  }, [bodyRef, contentKey]);

  if (items.length < 3) return null;

  const handleJump = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    if (typeof history !== "undefined") {
      history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <>
    {wide && (
      <nav className="essay-rail" aria-label="Sections in this essay">
        <p>In this essay</p>
        <ol>
          {items.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} onClick={(e) => handleJump(e, item.id)}>{item.text}</a>
            </li>
          ))}
        </ol>
      </nav>
    )}
    <nav aria-label="In this essay" className="essay-contents" style={{ maxWidth: "var(--w-read)" }}>
      <details open={open} onToggle={e => setOpen(e.currentTarget.open)}>
        {/* The whole closed line is the tap target (44px), not its 12px label. */}
        <summary
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: "44px",
            fontFamily: "var(--U)",
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.13em",
            color: "var(--ink-muted)",
            cursor: "pointer",
          }}
        >
          In this essay
        </summary>
        <ol
          style={{
            listStyle: "none",
            margin: "4px 0 16px",
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          {items.map(item => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={e => handleJump(e, item.id)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: "44px",
                  fontFamily: "var(--B)",
                  fontSize: "15px",
                  lineHeight: 1.4,
                  color: "var(--ink-muted)",
                  textDecoration: "none",
                  transition: "color 0.2s",
                }}
                onMouseEnter={e => (e.currentTarget.style.color = "var(--ink)")}
                onMouseLeave={e =>
                  (e.currentTarget.style.color = "var(--ink-muted)")
                }
              >
                {item.text}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
    </>
  );
}

/**
 * EssayTools: the one row above an essay, two controls only (WAVE-1, "Essay
 * chrome"): Listen (the device's own voice) and "Aa", which opens the
 * reader's text size and Focus in place. Set quietly between two hairlines
 * (.essay-tools in index.css) so nothing here competes with the first
 * sentence. Save, Share and Print wait at the end of the essay.
 */
function EssayTools({
  title,
  author,
  bodyRef,
  measure,
  textSize,
  focus,
  onFocus,
}: {
  title: string;
  author: string;
  bodyRef: React.RefObject<HTMLDivElement | null>;
  measure: string;
  textSize: ReturnType<typeof useTextSize>;
  focus: boolean;
  onFocus: () => void;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="no-print essay-tools" role="group" aria-label="Reading tools" style={{ maxWidth: measure }}>
      <div className="essay-tools__row">
        <ListenButton target={bodyRef} title={title} byline={`By ${author}`} />
        <div className="essay-tools__set">
          <button type="button" className="essay-aa" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={panelId} style={shareTrigger}>
            <span aria-hidden="true">Aa</span>
            <span className="sr-only">Text size and focus</span>
          </button>
        </div>
      </div>
      <div id={panelId} hidden={!open} className="essay-aa__panel">
        <TextSize size={textSize.size} onChange={textSize.setSize} saveFailed={textSize.saveFailed} />
        <button type="button" onClick={onFocus} aria-pressed={focus} style={shareTrigger}>
          <BookOpen size={16} aria-hidden />
          {focus ? "Exit focus" : "Focus"}
        </button>
      </div>
    </div>
  );
}

/**
 * EssayEnd: one row after the essay: Save, Share, Print. Share opens in place
 * and holds every way to pass the essay on that the page had before: Copy
 * link and Share on Facebook, Cite this, Send to my phone, the three notes
 * (a skeptic, a pastor, a spouse), and the small-group guide where one
 * exists. Save writes to My Library on this device and says so, or says
 * plainly that it could not.
 */
function EssayEnd({
  title,
  author,
  path,
  url,
  summary,
  date,
  groupGuide,
  measure,
}: {
  title: string;
  author: string;
  path: string;
  url: string;
  summary?: string;
  date: string;
  groupGuide: string | null;
  measure: string;
}) {
  const lib = libraryPath(path);
  const saved = useLibrary().some((i) => i.href === lib);
  const [status, setStatus] = useState<"" | "saved" | "removed" | "failed">("");
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggleSave = () => {
    const ok = saved ? removeFromLibrary(lib) : saveToLibrary({ href: lib, title, kind: "Essay", date: date || undefined });
    setStatus(ok ? (saved ? "removed" : "saved") : "failed");
  };
  return (
    <div className="no-print essay-end" role="group" aria-label="Keep or pass on this essay" style={{ maxWidth: measure }}>
      <div className="essay-end__row">
        <button type="button" onClick={toggleSave} aria-pressed={saved} style={takeButton}>
          {saved ? <BookmarkCheck size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />}
          {saved ? "Saved" : "Save"}
        </button>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={panelId} style={takeButton}>
          <Share2 size={16} aria-hidden />
          Share
          <ChevronDown size={16} aria-hidden style={{ transform: open ? "rotate(180deg)" : "none" }} />
        </button>
        <button type="button" onClick={() => window.print()} style={takeButton}>
          <Printer size={16} aria-hidden /> Print
        </button>
      </div>
      <p aria-live="polite" className="essay-tools__status essay-end__status">
        {status === "saved" && (
          <>
            Saved to <Link href="/my-library">My Library</Link>, in this browser.
          </>
        )}
        {status === "removed" && "Removed from My Library."}
        {status === "failed" && SAVE_FAILED}
      </p>
      <div id={panelId} hidden={!open} className="essay-end__share" role="region" aria-label="Share this essay">
        {/* Plain sharing first: the link itself, and Facebook by name. */}
        <EssayShare url={url} />
        <CitationCopy title={title} url={url} publishedDate={date} author={author} />
        <SendButton title={title} href={path} summary={summary} label="Send to my phone" />
        {/* Three-audience share: a skeptic, a pastor, a spouse */}
        <AudienceShare title={title} url={url} />
        {groupGuide && (
          <Link href={groupGuide} style={{ ...shareTrigger, color: "var(--ink)" }}>
            Use this with your small group
          </Link>
        )}
      </div>
    </div>
  );
}

/** What the page renders: the database post, or the shelf's rewrite of it. */
interface EssayView {
  slug: string;
  title: string;
  excerpt: string | null;
  /** Present only when an editor has written one. Never invented here. */
  summary?: string | null;
  body: string | null;
  pillar: string | null;
  coverImage: string | null;
  audience: string | null;
  readingTimeMinutes: number | null;
  publishedAt: Date | string | null;
  createdAt: Date | string | null;
  updatedAt: Date | string | null;
}

export default function ArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const bodyRef = useRef<HTMLDivElement>(null);

  // The shelf decides what this URL shows (lib/shelf.ts). A pending shelf
  // essay with no rewrite yet needs nothing from the server; one with a
  // rewrite renders that file instead of the database body.
  const entry = shelfEntry(slug);
  const rewrite = overrideMeta(slug);
  const waitingOnRewrite = entry?.status === "pending" && !rewrite;

  const postQuery = trpc.posts.getBySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: Boolean(slug) && !waitingOnRewrite }
  );
  const rewriteQuery = useQuery({
    queryKey: ["essay-rewrite", slug],
    queryFn: () => fetchJson(overrideUrl(slug ?? ""), isEssayOverride),
    enabled: Boolean(slug && rewrite),
  });

  // Drawn as a transition when it arrives, so React renders the essay in
  // slices: straight from the query it was one task of 141 ms on a desktop
  // machine, about four times that on the phone Lighthouse simulates. Until
  // that first draw is done the loading line (or the prerendered text) stays.
  const dbPost = useDeferredValue(postQuery.data ?? null);
  const rewritten = useDeferredValue(rewriteQuery.data ?? null);
  const arriving = dbPost !== (postQuery.data ?? null) || rewritten !== (rewriteQuery.data ?? null);
  const post: EssayView | null = rewritten
    ? {
        slug: rewritten.slug,
        title: rewritten.title,
        excerpt: rewritten.excerpt || null,
        body: rewritten.body,
        pillar: dbPost?.pillar ?? null,
        coverImage: dbPost?.coverImage ?? null,
        audience: dbPost?.audience ?? null,
        readingTimeMinutes: Math.max(1, Math.round(rewritten.body.split(/\s+/).filter(Boolean).length / 225)),
        publishedAt: dbPost?.publishedAt ?? rewritten.updated,
        createdAt: dbPost?.createdAt ?? rewritten.updated,
        updatedAt: rewritten.updated,
      }
    : dbPost
      ? {
          slug: dbPost.slug,
          title: dbPost.title,
          // The shelf's own line when it has one (blurb "" means no line);
          // otherwise the excerpt, with the entities Substack left decoded.
          excerpt:
            entry?.blurb !== undefined ? entry.blurb || null : cleanExcerpt(dbPost.excerpt) || null,
          body: dbPost.body ?? null,
          pillar: dbPost.pillar ?? null,
          coverImage: dbPost.coverImage ?? null,
          audience: dbPost.audience ?? null,
          readingTimeMinutes: dbPost.readingTimeMinutes ?? null,
          publishedAt: dbPost.publishedAt ?? null,
          createdAt: dbPost.createdAt ?? null,
          updatedAt: dbPost.updatedAt ?? null,
        }
      : null;

  // Reading-focus mode (board rec #10): a page-level calm that reduces the
  // article to title + body, persisted so the preference survives a reload.
  // Related essays now come from the static RelatedEssays component (board
  // rec #9) — no backend index fetch here.
  const [focus, setFocus] = useState<boolean>(() =>
    readStoredJSON(
      "livewell-reading-focus",
      (x): x is boolean => typeof x === "boolean",
      false
    )
  );
  const toggleFocus = () => {
    setFocus(prev => {
      const next = !prev;
      writeStoredJSON("livewell-reading-focus", next);
      return next;
    });
  };
  // The reader's text size (A− / A+), kept on this device, separate from Focus.
  const textSize = useTextSize();

  // Depth telemetry (board rec #17): emit "essay_read_complete" once, when a
  // zero-chrome sentinel at the foot of the body scrolls into view — a real
  // read, not an open (firing on mount would measure clicks, not reading). The
  // ref flag guarantees a single emit per mount and re-arms on navigation.
  const bodyEndRef = useRef<HTMLDivElement>(null);
  const readCompleteRef = useRef(false);
  const postSlug = post?.slug;
  useEffect(() => {
    readCompleteRef.current = false;
    const sentinel = bodyEndRef.current;
    if (!sentinel || !postSlug || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting) && !readCompleteRef.current) {
          readCompleteRef.current = true;
          trackEssayComplete(postSlug);
          // If the reader reached this essay from a topic pathway (?path=<slug>),
          // finishing it completes that step — depth metric #4 (path_step_complete).
          const pathSlug = new URLSearchParams(window.location.search).get("path");
          if (pathSlug) trackPathStep(pathSlug, postSlug);
          recordReadEvent(`/writing/${postSlug}`);
          // Depth's memory (P13): a finished essay joins the device-local read
          // set the reading paths use for "pick up here."
          markEssayRead(postSlug);
          observer.disconnect();
        }
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [postSlug]);

  if (waitingOnRewrite && entry) {
    return (
      <RetiredEssayNotice
        slug={entry.slug}
        title={entry.title}
        pending
        section={nearestSection(entry.slug)}
      />
    );
  }

  // An essay with a rewrite shows as soon as its file loads. The database row
  // (its pillar, dates and cover image) fills in when the server answers, and
  // a slow, missing or failed row never holds the essay back.
  if ((rewrite ? rewriteQuery.isLoading : postQuery.isLoading) || (arriving && !post)) {
    return (
      <Layout>
        <div style={{ padding: "var(--s-6) var(--s-4)", textAlign: "center" }}>
          <div style={{ color: "var(--ink-muted)" }}>Loading article…</div>
        </div>
      </Layout>
    );
  }

  // A request that failed is not an article that does not exist. Telling a
  // reader the piece is gone when the server simply did not answer is a lie
  // the reader has no way to check, and it loses them for good.
  if (rewrite ? rewriteQuery.isError : postQuery.isError) {
    return (
      <Layout>
        <div style={{ padding: "var(--s-6) var(--s-4)" }}>
          <LoadFailed
            what="This essay"
            onRetry={() => void (rewrite ? rewriteQuery.refetch() : postQuery.refetch())}
            backHref="/writing"
            backLabel="All essays"
          />
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <section className="nf" aria-labelledby="nf-title">
          <div className="nf__inner">
            <p className="eyebrow nf__eyebrow">Essay not found</p>
            <h1 id="nf-title" className="nf__title">
              There is no essay here.
            </h1>
            <p className="nf__text">The address may have changed, or the link was wrong. The essays are all still where they were.</p>
            <div className="nf__actions">
              <Link href="/writing" className="pg-action">
                All essays
              </Link>
              <Link href="/search" className="pg-action pg-action--quiet">
                Search the site
              </Link>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  // Off the shelf: the URL still answers, with a short notice that points on.
  const visibility = essayVisibility(post.slug, essayDate(post));
  if (visibility === "retired" || visibility === "pending") {
    return (
      <RetiredEssayNotice
        slug={post.slug}
        title={post.title}
        pending={visibility === "pending"}
        section={nearestSection(post.slug, pillarToTrack(post.pillar))}
      />
    );
  }

  // The body as Markdown, with the import's broken structure repaired and a
  // repeated title dropped; the drop cap only when it opens on real prose.
  const bodyMarkdown = post.body ? stripDuplicateTitle(normalizeEssayBody(post.body), post.title) : "";
  const dropCap = opensWithProse(bodyMarkdown);
  const kickerSection = sectionBySlug(entry?.section);

  const canonical = articleUrl(post.slug);
  // The body in two parts only when a real cover sits after the opening section.
  const [opening, rest] = post.coverImage ? splitAtFirstSection(bodyMarkdown) : [bodyMarkdown, ""];
  const bodyComponents = {
    blockquote: ({ children }: { children?: React.ReactNode }) => (
      <ShareableQuote shareTitle={post.title} shareUrl={canonical}>
        {children}
      </ShareableQuote>
    ),
  };
  const esvNotice = owesEsvNotice(bodyMarkdown, { rewrite: Boolean(rewritten) });
  const inShort = typeof post.summary === "string" ? post.summary.trim() : "";
  const essayPath = `/writing/${post.slug}`;
  const description = answerBoxFor(essayPath)?.description || inShort || post.excerpt || post.title;
  const ogImage = post.coverImage || OG_DEFAULT_IMAGE;
  const publishedIso = String(post.publishedAt || post.createdAt || "");
  const author = ARTICLE_AUTHORS[post.slug] ?? "James Bell";
  // Save and send carry the essay's own path, so a saved essay is one entry in
  // My Library however the reader arrived (?path=, #section).
  const summary = post.excerpt ?? undefined;
  // The reading column. The type's own size is a token (--fs-read) scaled by
  // the reader's choice (--read-scale), so a phone and a desk each get theirs.
  const measure = focus ? "36em" : "var(--w-read)";

  return (
    <Layout>
      <div className="no-print">
        <ReadingProgressBar />
      </div>
      <SEOMeta
        title={
          post.slug.startsWith("teen-") && !/teen/i.test(post.title)
            ? `${post.title}, for teenagers`
            : post.slug === "what-the-bible-actually-says-about-money-and-wealth"
              ? "What the Bible Actually Says About Money and Wealth"
              : post.title
        }
        description={description}
        image={ogImage}
        url={canonical}
        type="article"
        author={author}
        publishedDate={publishedIso}
        modifiedDate={String(post.updatedAt || publishedIso)}
        structuredData={[
          getArticleSchema(
            post.title,
            description,
            publishedIso,
            String(post.updatedAt || publishedIso),
            ogImage,
            canonical,
            undefined,
            undefined,
            undefined,
            author,
            inShort || undefined
          ),
          getBreadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Essays", url: `${SITE_URL}/writing` },
            { name: post.title, url: canonical },
          ]),
        ]}
      />
      {/* print-paper: printed, the essay is ink on paper whatever the screen's
          theme (index.css, end of file). */}
      <article className={focus ? "lw-reading-focus print-paper" : "print-paper"}>
        {/* HEADER: the title block of a publication, centered on the page.
            Section, title, one line under it, then name, minutes and date.
            Nothing to press here: the reading tools are one quiet row at the
            top of the column below, and the way back to the shelf is the
            section name above the title (.essay-head in index.css). */}
        <section className="essay-head" style={{ background: "var(--bone)" }}>
          <div
            style={{
              maxWidth: "var(--w-prose)",
              margin: "0 auto",
              textAlign: "center",
            }}
          >
            {/* Kicker: the shelf section the essay sits in, or Latest for a
                new post off the shelf (the names /writing uses). */}
            <div className="essay-kicker" style={{ display: "flex", justifyContent: "center" }}>
              <Link
                href={kickerSection ? sectionHref(kickerSection) : "/writing"}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  fontFamily: "var(--U)",
                  fontSize: "13px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.13em",
                  color: "var(--mustard-text)",
                  textDecoration: "none",
                }}
              >
                <span aria-hidden style={{ width: "24px", height: "1px", background: "var(--mustard)" }} />
                {kickerSection ? kickerSection.name : "Latest"}
              </Link>
            </div>

            {/* Title */}
            <h1
              className={post.excerpt ? "essay-title" : "essay-title essay-title--alone"}
              style={{
                fontFamily: "var(--F)",
                fontSize: "var(--fs-h1)",
                fontWeight: 400,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                color: "var(--ink)",
              }}
            >
              {smartQuotes(post.title)}
            </h1>

            {/* Standfirst / dek (size and air in .essay-dek) */}
            {post.excerpt && (
              <p
                className="essay-dek"
                style={{
                  fontFamily: "var(--F)",
                  color: "var(--ink-muted)",
                  fontStyle: "italic",
                  maxWidth: "32em",
                }}
              >
                {smartQuotes(post.excerpt)}
              </p>
            )}
            <InShortFor path={essayPath} />
            {inShort && (
              <aside aria-label="In short" style={{ margin: "1.25rem 0 0", maxWidth: "36em" }}>
                <p className="eyebrow">In short</p>
                <p style={{ fontFamily: "var(--font-reading)", color: "var(--ink)", margin: "0.4rem 0 0" }}>{smartQuotes(inShort)}</p>
              </aside>
            )}

            {/* Mustard rule */}
            <div
              aria-hidden
              className="essay-rule"
              style={{
                width: "64px",
                height: "2px",
                background: "var(--mustard)",
              }}
            />

            {/* Meta row — byline · audience/reading time · date */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "16px",
                flexWrap: "wrap",
                fontFamily: "var(--U)",
                fontSize: "13px",
                color: "var(--ink-muted)",
              }}
            >
              <span style={{ color: "var(--ink)", fontWeight: 500 }}>{author}</span>
              <span aria-hidden style={{ opacity: 0.5 }}>·</span>
              <span>{post.readingTimeMinutes ?? 5} min read</span>
              {post.publishedAt && (
                <>
                  <span aria-hidden style={{ opacity: 0.5 }}>·</span>
                  <time dateTime={publishedIso}>
                    {new Date(post.publishedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                </>
              )}
            </div>
          </div>
        </section>

        {/* No art between the header and the text: the reader meets the
            essay's first sentence next. A real cover sits after the opening
            section (below); generated art is not drawn on the essay page. */}

        {/* BODY */}
        <section className="essay-main">
          {/* One quiet row of reading tools between two hairlines: Listen
              (the device's own voice reads the body), text size and Save
              (both kept on this device), and Focus, which doubles as "Exit
              focus" since the body is never hidden. Send, Print and Cite
              wait at the end of the essay. */}
          <EssayTools
            key={post.slug}
            title={post.title}
            author={author}
            bodyRef={bodyRef}
            measure={measure}
            textSize={textSize}
            focus={focus}
            onFocus={toggleFocus}
          />
          <QuoteSelectionShare title={post.title} url={canonical} bodyRef={bodyRef} />
          {!focus && <TableOfContents bodyRef={bodyRef} contentKey={post.slug} />}
          <div
            className={dropCap ? "article-body" : "article-body prose-section"}
            ref={bodyRef}
            style={{ maxWidth: measure, margin: "0 auto", "--read-scale": textSize.scale } as React.CSSProperties}
          >
            {post.body ? (
              <>
                <Markdown components={bodyComponents}>{opening}</Markdown>
                {/* A real cover, after the opening section: art for the
                    screen, never ahead of the first sentence or on paper. */}
                {post.coverImage && (
                  <figure className="no-print" style={{ margin: "2em 0" }}>
                    <img
                      src={post.coverImage}
                      alt=""
                      width={1200}
                      height={630}
                      loading="lazy"
                      style={{
                        width: "100%",
                        height: "auto",
                        aspectRatio: "16 / 9",
                        objectFit: "cover",
                        borderRadius: "var(--radius-sm)",
                        display: "block",
                        margin: 0,
                      }}
                    />
                  </figure>
                )}
                {rest && <Markdown components={bodyComponents}>{rest}</Markdown>}
              </>
            ) : (
              <p style={{ fontStyle: "italic", color: "var(--ink-muted)" }}>
                This article is in preparation.
              </p>
            )}
          </div>

          {/* Crossway's notice, for an essay that quotes the ESV (lib/esv).
              Printed with the essay, since the quotations are. */}
          {esvNotice && (
            <p
              className="essay-esv-notice"
              style={{
                maxWidth: measure,
                margin: "var(--s-4) auto 0",
                fontFamily: "var(--U)",
                fontSize: "12px",
                lineHeight: 1.6,
                color: "var(--ink-muted)",
              }}
            >
              {ESV_NOTICE}
            </p>
          )}

          {/* Depth-telemetry sentinel — a 1px, aria-hidden anchor at the foot
              of the essay body; entering the viewport marks a completed read.
              One observer, two sinks: Vercel Analytics (lib/telemetry) and the
              site's own read_events table (recordReadEvent), which feeds the
              admin dashboard's "Essays finished" tile. */}
          <div ref={bodyEndRef} aria-hidden style={{ height: 1 }} />

          {/* After the essay, in both modes: Save, Share (Copy link, Facebook,
              Cite, Send to my phone, the three notes, the group guide) and Print. */}
          <EssayEnd
            key={post.slug}
            title={post.title}
            author={author}
            path={essayPath}
            url={canonical}
            summary={summary}
            date={publishedIso}
            groupGuide={post.slug && DISCUSSION_GUIDES[post.slug] ? `/group-guide/${post.slug}` : null}
            measure={measure}
          />
        </section>

        {/* AFTER THE ESSAY: hidden in reading-focus mode, and never printed.
            One next essay and one Substack box, then the way back to the
            shelf (AUDIT 2026-11, decision 14). The book card, the tool card,
            the list of four essays, the author card and the line of other
            channels used to sit here too; six asks read as none. The footer
            still carries the Follow James row on every page. */}
        {!focus && (
          <div className="no-print">
            <NextEssay post={post} />

            <section
              style={{
                background: "var(--bone-warm)",
                padding: "var(--s-5) var(--s-4)",
              }}
            >
              <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
                <NewsletterSignup variant="inline" source="article" />
              </div>
            </section>

            <PageEndNav back={{ href: "/writing", label: "All essays" }} />
          </div>
        )}
      </article>
    </Layout>
  );
}
