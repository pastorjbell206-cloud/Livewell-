/**
 * Critical reviews of books James Bell has read. The data is
 * client/src/data/book-reviews.json: one object per book, the approved
 * review text in paragraphs, never rewritten by a page.
 */
import data from "@/data/book-reviews.json";

export interface BookReview {
  slug: string;
  title: string;
  author: string;
  publisher: string;
  year: number;
  isbn: string;
  kicker: string;
  href: string;
  seoTitle: string;
  seoDescription: string;
  paragraphs: string[];
  /** An Amazon search or product URL. The page adds the associate tag. */
  amazonUrl?: string;
}

export interface BookReviewShelf {
  href: string;
  title: string;
  line: string;
  seoTitle: string;
  seoDescription: string;
}

export const BOOK_REVIEW_SHELF: BookReviewShelf = data.shelf;
export const BOOK_REVIEWS: BookReview[] = data.reviews;
export const BOOK_REVIEW_ESV_NOTICE: string = data.esvNotice;

const BY_SLUG = new Map(BOOK_REVIEWS.map((r) => [r.slug, r] as const));

export function bookReview(slug: string): BookReview | undefined {
  return BY_SLUG.get(slug);
}

export function reviewHref(slug: string): string {
  return `/books/reviews/${slug}`;
}

export function reviewText(review: BookReview): string {
  return review.paragraphs.join("\n\n");
}
