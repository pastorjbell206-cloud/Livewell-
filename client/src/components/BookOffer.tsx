/**
 * The short lines on an ebook's own page. These titles are sold from /books.
 * The page does not offer a free file.
 */

/** The small label over the title. */
export function useEbookLabel(): string {
  return "Ebook only";
}

export function EbookLabel() {
  return <>{useEbookLabel()}</>;
}

/** Beside the link to the books page. */
export function OfferMeta({ pdf }: { pdf: string }) {
  void pdf;
  return <>Ebook only. The file is on the books page.</>;
}

/** Under "Read it now". */
export function OfferLine() {
  return <>This title is an ebook. It is listed on the books page.</>;
}
