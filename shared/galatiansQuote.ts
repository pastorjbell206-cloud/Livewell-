/**
 * Galatians 2:2, ESV. The essay "The Bible Assumes You Will Be Wrong" quoted
 * a paraphrase of Paul's line. The served body is the database row, so the
 * correction is applied when that row is read.
 */
export const GALATIANS_2_2_SLUG = "the-bible-assumes-you-will-be-wrong";
const PARAPHRASE = "in case I was running or had run in vain";
const ESV = "in order to make sure I was not running or had not run in vain";

export function correctGalatiansQuote(slug: string | null | undefined, body: string | null | undefined): string | null | undefined {
  if (slug !== GALATIANS_2_2_SLUG || typeof body !== "string" || !body.includes(PARAPHRASE)) return body;
  return body.split(PARAPHRASE).join(ESV);
}
