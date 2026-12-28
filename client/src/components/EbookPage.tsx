/**
 * The page of an ebook that is for sale: its cover, what it argues, its
 * chapters, and the button that buys it, at the top and again at the foot.
 * Each page file keeps its own SEOMeta (the prerender reads the literals) and
 * hands the rest here. Title, subtitle, cover and page count come from the
 * shelf (lib/shelfItems.ts), so a page cannot disagree with /books.
 */
import type { ReactNode } from "react";
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import BuyBook from "@/components/BookOffer";
import { BookNextSteps } from "@/components/BookNextSteps";
import { SHELF_ITEMS } from "@/lib/shelfItems";

export interface EbookPageProps {
  /** The book's folder under /ebook/. */
  folder: string;
  path: string;
  /** The SEOMeta element. */
  head: ReactNode;
  opener: string;
  paragraphs: string[];
  closing: string;
  contents?: { title: string; chapters: string[] };
  /** A film that belongs to the page. */
  film?: ReactNode;
}

const prose: React.CSSProperties = { fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.75, color: "var(--ink)" };

export default function EbookPage({ folder, path, head, opener, paragraphs, closing, contents, film }: EbookPageProps) {
  const book = SHELF_ITEMS.find((i) => i.folder === folder)!;
  return (
    <Layout>
      {head}
      <section style={{ background: "var(--charcoal)", color: "var(--charcoal-fg)", padding: "var(--s-6) var(--s-4)" }}>
        <div className="book-detail-hero" style={{ maxWidth: "var(--w-content)", margin: "0 auto", display: "grid", gap: "var(--s-5)", alignItems: "center" }}>
          <img
            src={book.cover.large}
            srcSet={`${book.cover.src} 400w, ${book.cover.large} 800w`}
            sizes="(max-width: 640px) 260px, 320px"
            alt={`Cover of ${book.title}, by James Bell`}
            width={800}
            height={1200}
            style={{ width: "100%", height: "auto", borderRadius: "var(--radius-sm)", boxShadow: "0 16px 48px rgba(0,0,0,.45)" }}
          />
          <div>
            <Place path={path} after="Ebook" dark style={{ margin: 0 }} />
            <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(32px, 4.6vw, 52px)", fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.02em", margin: "16px 0 12px" }}>
              {book.title}
            </h1>
            <p style={{ fontFamily: "var(--F)", fontSize: "20px", fontStyle: "italic", color: "var(--charcoal-fg)", margin: "0 0 8px" }}>{book.subtitle}</p>
            <p style={{ fontFamily: "var(--U)", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--charcoal-fg-muted)", margin: "0 0 20px" }}>
              James Bell
            </p>
            <BuyBook folder={folder} />
          </div>
        </div>
      </section>

      {film}

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <p style={{ fontFamily: "var(--F)", fontSize: "26px", lineHeight: 1.4, color: "var(--ink)", margin: "0 0 28px" }}>{opener}</p>
          <div style={prose}>
            {paragraphs.map((p) => (
              <p key={p} style={{ margin: "0 0 1.2em" }}>{p}</p>
            ))}
            <p style={{ margin: 0, fontWeight: 600 }}>{closing}</p>
          </div>
        </div>
      </section>

      {contents && (
        <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
          <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
            <p className="eyebrow" style={{ margin: 0 }}>What's inside</p>
            <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "10px 0 28px" }}>{contents.title}</h2>
            <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {contents.chapters.map((title, i) => (
                <li key={title} style={{ display: "flex", gap: "16px", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ fontFamily: "var(--U)", fontSize: "13px", fontWeight: 600, color: "var(--mustard-text)", flex: "0 0 28px", paddingTop: "3px" }}>{i + 1}</span>
                  <span style={{ fontFamily: "var(--F)", fontSize: "19px", color: "var(--ink)", lineHeight: 1.3 }}>{title}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section style={{ background: "var(--charcoal)", color: "var(--charcoal-fg)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 400, margin: "0 0 14px", color: "inherit" }}>Get {book.title}</h2>
          <BuyBook folder={folder} />
        </div>
      </section>

      <BookNextSteps slug={folder} />
    </Layout>
  );
}
