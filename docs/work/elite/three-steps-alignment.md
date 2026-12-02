# The three steps, everywhere the site says what it is for

2026-12-02. The welcome film (film/livewell-welcome-2/script.json, approved by
James on 2026-12-01) names the need and then three steps: know what you
believe; understand why; learn to live it well. This table lines up every
place the site tells a visitor what LiveWell is for, or where to begin.

Source key: **Film** = a line of the approved film script, word for word.
**Headline** = `HOME_HEADLINE`, chosen by James on 2026-11-27. **Catalogue** =
a room's own name in `siteCatalog.ts`. **Existing** = words already on the
page, moved, not rewritten.

| Place | Before | After | Source | James decides? |
|---|---|---|---|---|
| Homepage, the line by the headline (`HOME_LINE`) | "This site is here to help you study the Bible in its context, learn the church's long history, and think through the hardest questions of our time with patience and depth." (under the headline) | "So many voices tell you what to believe. So many churches. So many belief systems. So many books. Where do you start?" (now before the headline: the need first) | Film, the first two lines | Decided: James chose the film's words (2026-12-02) |
| Homepage headline (`HOME_HEADLINE`) | Know what you believe. Understand why. Learn to live it well. | unchanged | Headline | No |
| Homepage step 1 | "Know what you believe" opens What Christians believe | unchanged | Headline, Catalogue | No |
| Homepage step 2 | "Know why you believe it" opens The case for the faith | "Understand why" opens Church history (the course, the creeds, the traditions guide) | Headline, Catalogue | Decided: James chose Church history (2026-12-02) |
| Homepage step 3 | "Learn how to explain it" opens Honest Answers | "Learn to live it well" opens Everyday life | Headline, Catalogue | No (follows the headline and the film) |
| Homepage welcome film | the three steps | unchanged | Film | No |
| /start page top | "Start where you are" / "Pick the one that sounds like you." | "Start where you are" / "Know what you believe. Understand why. Learn to live it well." then "Pick the one that sounds like you" as the label over the roads | Headline, Existing | No |
| /start search description | "One road for a new Christian or someone coming back to church: read the Gospel of John, learn to pray, find a church, and take the first eight weeks." (described one road only) | "Where to start on LiveWell: know what you believe, understand why, and learn to live it well. Pick the road that sounds like you." | Headline, Existing | No |
| Footer line under the name | "Theology that carries the weight of everyday life." | "Know what you believe. Understand why. Learn to live it well." | Headline | No |
| Site description for search engines (WebSite schema) | "Theology that carries the weight of everyday life. Essays on faith, justice, marriage, parenting, and pastoral ministry." | the homepage's own description: "Know what you believe, understand why, and learn to live it well: a free Study Bible with notes on every chapter, church history, family devotions, and honest answers." | Existing (`META_DESCRIPTION`) | No |
| Homepage search description (`META_DESCRIPTION`) | already the three steps | unchanged | Existing | No |
| /about pull quote (`HOME_WHY`) | "What does it look like to follow Jesus when the culture around you no longer shares your assumptions? ..." | "With so many voices, churches and belief systems out there, it's hard to know what you believe ... That's where the name came from." | James's own statement of 2026-12-01, drafted at his request ("i want you to write a new one") | Drafted 2026-12-02; James to approve the wording |
| Menu: Academy front line | "Five levels, from first opening the Bible to explaining it to others." | unchanged | his 2026-11-27 Academy brief | No |
| Menu: "Publishing" group | "Publishing" | "Essays and books" (the same pages, in the same order) | new label | Decided: James chose "Essays and books" (2026-12-02) |
| YouTube banner and channel description (off the site) | "Learning to follow Jesus, and live well, in post-Christian America." | not touched (account settings) | | Yes: he updates it, or tells a session to |

## "Post-Christian" on the site

Sorted 2026-12-02 with `grep -rl "post-Christian" client/src`.

Site framing a newcomer meets: none left on the homepage, /start or the menu.
The /about pull quote carried the same frame ("when the culture around you no
longer shares your assumptions"); at James's request it was redrafted on
2026-12-02 from his own statement of the site's purpose.

His writing, not touched: the essays and the named "post-Christian series"
(Exile, ReadingPaths, the PostChristian and HonestQuestions landing pages, the
church-history landing page, SermonSeries, discussion guides, the Table page's
link to /exile, the Baptist and Methodist comparison). Comments in code that
mention the word were corrected where they described the old headline.

Unused constants in `positioning.ts` (`PRIMARY_HEADLINE`, `PRIMARY_SUBHEAD`,
`PRIMARY_SUBHEAD_SHORT`) still hold the old wording; no page imports them.
