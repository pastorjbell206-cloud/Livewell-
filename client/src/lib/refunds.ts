/**
 * The refund policy for everything LiveWell sells, in one place (James,
 * 2026-12-23: "give a generous refund policy"). Every page that sells
 * something shows REFUND_LINE and links to the whole of it at REFUND_HREF
 * (pages/Terms.tsx). Change the number of days here and nowhere else.
 */
export const REFUND_DAYS = 60;
export const REFUND_HREF = "/terms#refunds";
export const REFUND_LINE = `Full refund within ${REFUND_DAYS} days, for any reason.`;
export const REFUND_POLICY: string[] = [
  `If something you bought here isn't right for you, write within ${REFUND_DAYS} days and you'll get all of your money back. You don't have to give a reason.`,
  "This covers every ebook, study guide, bundle and church license. You can keep the file. If you bought a church license, please stop making new copies once you've been refunded.",
  "The money goes back to the card or account you paid with. Your bank may take several days to show it.",
  `If a download fails, a file is damaged, or you were charged by mistake, write at any time, even after ${REFUND_DAYS} days, and it will be put right.`,
];
