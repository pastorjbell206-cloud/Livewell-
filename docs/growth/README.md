# LiveWell growth: where it stands

23 December 2026. Work is on the branch `claude/todo-implementation-hhp4bm`. Nothing is live, sent, spent or charged.

| Asked for | Where |
| --- | --- |
| 1. Board assessment | Below |
| 2. Issue register | Below |
| 3. SEO improvements | Below, and `scripts/seo-audit.mjs` |
| 4. Email conversion | `email.md` |
| 5. Video production | `video/`, `content/video-queue/` |
| 6. Book catalog and commerce | `publishing.md` |
| 7. Publishing checklist | `publishing.md` |
| 8. Analytics and revenue | `links.md`, `revenue-model.xlsx` |
| 9. 30, 60, 90 days | `plan-30-60-90.md` |
| 10. Changes and tests | Below |
| 11. Going live and going back | Below |
| 12. Open issues and approvals | Below, and `owner-steps.md` |

## Board assessment

**The library is far ahead of the audience it reaches.** There are 3,379 pages, 121 narrated films and 222 one-minute answers. The reported Facebook reach is 18 to 25 million a month, and the reported list is 3,000. The largest opportunity is moving people from the first to the second. More content is not what is missing.

**The $5,000 goal is a stretch, not a next step.** On the assumptions in the workbook, the middle scenario adds about $2,000 a month in new media income by month 12. The goal falls between the middle and the best. In the careful scenario media income slips below today's, because paid readers leave faster than new ones come. New confirmed subscribers and paid readers kept matter more than any single platform. These are assumptions, and the first month is for replacing them.

**No book can be bought.** All four are "coming soon". A Higher Allegiance is closest.

**We cannot yet see what works.** The baseline has to come from James's own accounts. Until then, no one should claim growth.

## Issue register

| # | Issue | Before | After | Status |
| --- | --- | --- | --- | --- |
| 1 | Essays slow to show their text, phone, lab test | 5.4 s | 1.1 to 1.9 s | Fixed |
| 2 | Pages no other page's text linked to | 133 | 28 | Fixed in part |
| 3 | Links to addresses that redirect | 41 | 0 | Fixed |
| 4 | Pages with no main heading in their HTML | 17 | 1 | Fixed in part |
| 5 | Films with no upload date for search engines | 133 | 0 | Fixed, from the date each first reached the site |
| 6 | Related reading picked by section only | All essays | Chosen for all 104 | Fixed |
| 7 | Same signup words after every essay | One | By subject; care pages stay plain | Fixed |
| 8 | Signups not tied to a channel | Form only | Form and channel | Fixed |
| 9 | Subtitles cut off, one essay missing its first words | 10 and 1 | 0 | Fixed |
| 10 | The End of Christian America had no page | None | Page with six essays | Fixed |
| 11 | Paid file could be released before payment cleared | Yes | No | Fixed |
| 12 | A sale could go unrecorded | Yes | Stripe sends it again | Fixed |
| 13 | Failed checkout showed an internal note | Yes | Plain words | Fixed |
| 14 | Old domain, sitemap, robots, canonicals | Working | Working | Already resolved |
| 15 | Titles over 65 characters | 171 | 171 | Open. Rewrite by what Search Console shows. |
| 16 | Descriptions too short or long | 200 | 200 | Open, same reason |
| 17 | Whether Google has moved to the new domain | Not known | Not known | Blocked: Search Console |
| 18 | Visitors, subscribers, payouts | Not known | Not known | Blocked: James's accounts |
| 19 | "Is Christmas Actually Pagan?" not on the site | Missing | Missing | Blocked: Substack can't be reached from here |
| 20 | Refunds missing from our own records | Yes | Yes | Awaiting approval: database change |
| 21 | Welcome emails | None | Five drafts | Awaiting approval |
| 22 | Films, posts, calendar | None | Two weeks drafted | Awaiting approval |

Speeds are lab tests on this machine, a phone profile, three runs. They are not what Google measures from real readers. The front page scores 100. The two longest essays score 82 to 96, because the browser still does a lot of work after the text shows.

## Changes

- **Essays:** `client/src/components/RelatedEssays.tsx`, `ArticleDetail.tsx`, `data/essay-next*.json`, `scripts/build-essay-next.mjs`, `scripts/lib/essay-related.mjs`.
- **Search:** `scripts/prerender-heads.mjs`, `client/src/index.css`, `scripts/build-film-dates.mjs`, `scripts/seo-audit.mjs`, two reading paths, twelve essay subtitles or openings.
- **Counting:** `client/src/lib/firstTouch.ts`, `telemetry.ts`, `SubstackSignupForm.tsx`.
- **Books and shop:** `EndOfChristianAmerica.tsx`, `pressBooks.ts`, `StudyGuideCatalog.tsx`, `StagedCheckout.tsx`, `shared/storefrontCheckout.ts`, `api/index.ts`, `server/`.
- **Video:** `content/video-queue/`, `scripts/video-queue.mjs`.

Four new checks run on every pull request: the essay paths, film dates, video sheets, and the search audit. Test results are on the pull request.

## Going live and going back

1. James approves. The pull request is merged. Vercel builds it. There is no database change and no new setting.
2. Look at one essay, `/books/the-end-of-christian-america`, `/studyguides?guide=anger`, and the sitemap.
3. In Stripe, confirm the next notice is answered with success.
4. To go back, choose the previous deployment in Vercel and Promote. It takes about a minute and loses nothing. Then revert the merge.

## Open issues

- No outside account was read. Every audience and income figure is James's report.
- The video scripts are drafted from two essays, in James's voice. They need his ear.
- One essay quotes Clement of Alexandria, John Chrysostom and Richard Baxter with no source. The scripts leave those out. James should check them in the essay.
- Twelve reading paths under `/pathways` are in the sitemap with nothing linking to them. Link them or retire them.

**Needs James's approval:** merging this; sending or scheduling any email; publishing any film or post; any price, book listing, proof copy or ISBN; a test with a real card; the database change for refunds.
