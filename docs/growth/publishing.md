# Books and the shop

Checked 23 December 2026 in the code and data. Amazon itself was not searched.

## The four books

| | The End of Christian America | A Higher Allegiance | Blind Spots | Why Believe? |
| --- | --- | --- | --- | --- |
| Status on the site | Coming soon | Coming soon | Coming soon | Coming soon |
| Page | `/books/the-end-of-christian-america`, new | Yes | Yes | Yes |
| Finished manuscript | Not in the repository | Edited text in the repository | Edited text in the repository | Edited text in the repository, as Believe |
| Proofread by someone other than James | Not known | Not known | Not known | Not known |
| Front cover | Yes | Yes | Yes | Yes |
| Full print wrap: back, spine, bleed | Not found | Not found | Not found | Not found |
| ISBN | None | None | None | None |
| Price approved | No | No | No | No |
| Proof copy read | No record | No record | No record | No record |
| Amazon link | None | None | None | None |

**Order to release.** A Higher Allegiance first: its text is finished, it has the most essays leading to it, and six finished films come from it. Then Blind Spots, then Why Believe?. The End of Christian America last, because its manuscript is not here.

## For each title, in this order

1. Final text signed off by James. Someone else proofreads it.
2. Description, categories, keywords and author name (James C. Bell) settled, the same everywhere.
3. ISBN decided. KDP offers a free one that names KDP as the source; buying one keeps LiveWell Press as the publisher. A Kindle book does not need one.
4. Print file and wrap cover made to the final page count.
5. Price approved by James. The arithmetic is in `revenue-model.xlsx`.
6. Printed proof read cover to cover. This costs money and needs approval.
7. Published on KDP. James opens the listing himself and copies the link.
8. The link, price, ISBN, pages and date go in `client/src/lib/pressBooks.ts`, and status becomes `available`. The button appears by itself.
9. The essays that lead to the book, the newsletter, two Facebook posts and the related films go out in the same week, with one campaign word.

If a book goes into KDP Select, Amazon requires the ebook to be exclusive to it. The site offers some ebooks as downloads, so settle that first.

## The shop as it stands

111 PDFs and three bundles are listed, $5 to $19 each, bundles $49 to $149, with church licenses. The refund policy is a full refund within 60 days.

| Check | Result |
| --- | --- |
| Paid file refused while a payment is still clearing | Fixed, tested. It was released too early. |
| Sale recorded when the database fails | Fixed, tested. It was lost silently; Stripe is now asked to send it again. |
| Unsigned or forged payment notice | Refused, tested |
| Same notice twice | One record, by the session's own id |
| Canceled checkout | Returns to the shop, nothing charged |
| Which channel led to a sale | Now in the Stripe payment's metadata |
| "Buy the PDF" on a guide's page | Now opens that guide, not the top of a list of 111 |
| Refund shown in our own records | **Not done.** Stripe has it; our table does not. Needs a database change. |
| Real card, start to finish | **Not done.** It would be a real charge. |
| Margin report | Stripe fees and refunds are in the workbook. No report pulls them by itself. |

## For James to settle

- `/books` says "Print-published" above four books nobody can buy yet. Suggested: "Coming in print."
- Two bundles still have "pcn-" in their web names, and two Stripe products carry the network's name.
