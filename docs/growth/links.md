# Links that can be counted

Every link LiveWell puts somewhere else carries three words, so a reader who arrives can be traced to the post that sent them. Nothing about the reader is kept.

`https://readlivewell.com/writing/the-essay?utm_source=facebook&utm_medium=social&utm_campaign=parents-little-church`

| Word | Use only these |
| --- | --- |
| `utm_source` | `facebook`, `instagram`, `youtube`, `tiktok`, `substack`, `podcast` |
| `utm_medium` | `social` (Facebook, Instagram), `video` (YouTube, TikTok), `email` (Substack), `audio` (podcast) |
| `utm_campaign` | One short name for the piece, lower case, with hyphens. The same name on every channel. |

Never put these words on a link from one LiveWell page to another. It would erase where the reader came from.

The sheets in `video/` print every link ready to copy.

## What each number means

| Number | What it is | What it is not |
| --- | --- | --- |
| `newsletter_signup_started` | Someone pressed Subscribe on the site. `source` is the form (`essay-parents`, `footer`), `from` is the channel. | A subscriber |
| Substack, new subscribers | Someone confirmed by email | Always from the site |
| `essay_next_click` | Someone at the end of an essay went on. `kind` is next, deeper or book. | |
| `checkout_started` | Someone pressed Buy | A sale |
| Stripe, payments | A sale. The payment's metadata has `from`. | |

A signup form also gives Substack the first page of the visit, with these words, so Substack can show which page a subscriber began on.
