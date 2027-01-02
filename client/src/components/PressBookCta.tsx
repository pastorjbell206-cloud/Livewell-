/**
 * The action on a LiveWell Press book: the ebook, when it is for sale
 * here, then where the book stands with Amazon and one email field, or a
 * Buy button for each edition once data/amazon.json marks it live. No Amazon price is printed.
 */
import { Link } from "wouter";
import BuyBook from "@/components/BookOffer";
import { SubstackSignupForm } from "@/components/SubstackSignupForm";
import AmazonButtons from "@/components/storefront/AmazonButtons";
import { AMAZON_ASSOCIATE_DISCLOSURE } from "@shared/amazonAssociate";
import { booksShelfOffer } from "@/lib/booksShelfPricing";
import { pressListingLive, type PressBook } from "@/lib/pressBooks";

export function PressBookCta({ book, tone = "dark" }: { book: PressBook; tone?: "dark" | "light" }) {
  const ink = tone === "dark" ? "var(--charcoal-fg)" : "var(--ink)";
  const quiet = tone === "dark" ? "var(--charcoal-fg-muted)" : "var(--ink-muted)";
  if (!pressListingLive(book)) {
    const guide = book.guideReady;
    const ebook = booksShelfOffer(book.folder) !== null;
    return (
      <div>
        {ebook ? <div style={{ margin: "0 0 var(--s-5)" }}><BuyBook folder={book.folder} /></div> : null}
        <p className="eyebrow" style={{ color: "var(--mustard)", margin: "0 0 10px" }}>
          {book.status === "in-review"
            ? "In review at Amazon now"
            : ebook ? "Paperback and Kindle coming soon" : "Coming soon"}
        </p>
        <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 400, margin: "0 0 12px", color: "inherit" }}>
          {guide ? "Get the free study guide" : "Hear when it is on Amazon"}
        </h2>
        <p style={{ fontFamily: "var(--B)", fontSize: "16px", lineHeight: 1.7, color: ink, maxWidth: "46ch", margin: "0 0 18px" }}>
          {guide
            ? `Subscribe to LiveWell and the welcome emails include a free study guide for ${book.title}, with twelve readings for one reader or a small group. You will also get one email when the book is on Amazon.`
            : `Subscribe to LiveWell and you will get one email when ${book.title} is ${ebook ? "on Amazon" : "available"}.`}
        </p>
        <SubstackSignupForm source={`book-${book.slug}`} buttonLabel={guide ? "Get the study guide" : "Notify me"} tone={tone} />
        <p style={{ fontFamily: "var(--U)", fontSize: "13px", color: quiet, margin: "10px 0 0" }}>
          Substack will email you a link to confirm.
        </p>
        <p style={{ fontFamily: "var(--U)", fontSize: "15px", margin: "18px 0 0" }}>
          <Link href="/books" style={{ color: ink }}>
            {ebook ? "More ebooks by James" : "Ebooks by James you can read today"}
          </Link>
        </p>
      </div>
    );
  }
  return (
    <div>
      <p className="eyebrow" style={{ color: "var(--mustard)", margin: "0 0 14px" }}>Out now</p>
      <AmazonButtons slug={book.slug} title={book.title} paperbackUrl={book.paperbackUrl} kindleUrl={book.kindleUrl} tone={tone} />
      <p style={{ fontFamily: "var(--U)", fontSize: "13px", color: quiet, margin: "12px 0 0" }}>
        {AMAZON_ASSOCIATE_DISCLOSURE}
      </p>
      {booksShelfOffer(book.folder) ? (
        <div style={{ margin: "var(--s-5) 0 0" }}>
          <p style={{ fontFamily: "var(--B)", fontSize: "16px", color: ink, margin: "0 0 12px" }}>Or buy the PDF here:</p>
          <BuyBook folder={book.folder} />
        </div>
      ) : null}
    </div>
  );
}
