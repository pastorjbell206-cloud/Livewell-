# Welcome to LiveWell (five minutes): the claims in the script, and where each was checked

Written 2026-12-01 at James's request for a five-minute introduction: what the site is for, what is on it, and how to use it; not about James. Checked against origin/main on that date. No Scripture is quoted.

- **The three steps** ("Know what you believe. Understand why. Learn to live it well."): the homepage headline, `HOME_HEADLINE` in `client/src/lib/positioning.ts` (James's choice, 2026-11-27).
- **Study Bible, notes beside the text; a verse's meaning, its Hebrew or Greek word, cross-references**: `client/src/lib/siteCatalog.ts` (Study the Bible: "with notes beside every chapter"; "Study a Bible word"; "Follow a verse through the Bible"); CLAUDE.md Decision Log, "Study a Bible word, and follow a verse".
- **A page for every book, a timeline, an atlas, key chapters, Bible search**: siteCatalog (`bible.timeline`, `bible.atlas`, `bible.key-chapters`, `bible.search`, `bible.glance`).
- **One method and a seven-step guided walk**: `/study/how-to-study` and `?study=walk` (CLAUDE.md, "How to study, and the guided chapter study").
- **The Bible in a year; Memorize Scripture**: siteCatalog `bible.year`; CLAUDE.md, "Memorize Scripture teaches the BSB".
- **Doctrines from Scripture with history and creeds; views named where Christians differ**: `client/public/bible/doctrines/` (62 files); siteCatalog "Where Christians differ", "The creeds in brief".
- **Glossary; traditions ("Why there are so many churches, and where each came from")**: siteCatalog `questions.glossary`, `history.traditions`.
- **Church history in fourteen lessons, apostles to today; councils, heresies, witnesses**: CLAUDE.md "Church history is one course" (fourteen course essays); siteCatalog `history.*`.
- **Hard questions: objection at its strongest, what is true in it, evidence, what remains unresolved, sources named**: the sections of every piece under `client/public/questions/` (79 pieces in ten areas on 2026-12-01).
- **One-minute answers; tools to argue the case from both sides**: `client/src/data/shorts.json` (222); siteCatalog `tools.questions` ("Argue the case, compare the views, test how you read").
- **A room for skeptics**: `/skeptics` ("For skeptics: where to start if you do not believe, or are not sure").
- **Prayer, rest, worry, work, marriage, parenting; study guides; eight-week plans**: siteCatalog `tools.practise` ("Prayer, rest, worry and the week you are in"), `tools.plans` ("A plan for a hard season, one week at a time"), the marriage and parenting reading paths, `/studyguides`.
- **What the Bible says by subject; self-checks that don't grade**: siteCatalog `questions.wisdom`; `tools.checks` ("Short, honest self-checks. None of them grades you.").
- **Families: a devotion for every week of the year, one tonight (Read, talk, do, pray); a catechism; an illustrated Bible map for ages 7 to 16**: siteCatalog `family.devotions`, `family.tonight`, `family.catechism`, `bible.explorer`.
- **The Academy: programs of short sessions of about ten minutes; paths for exploring Christianity, new believers, the Old and New Testaments, theology, teenagers, faith at home; place kept on the device; unaccredited certificates**: `client/public/academy/programs.json` (13 programs on 2026-12-01: Exploring Christianity, New to Faith, Deep in the Old Testament, Deep in the New Testament, Theology in Depth, Faith for Teenagers, Faith at Home among them); CLAUDE.md "Tracks" and "The Academy"; `UNACCREDITED` in `client/src/lib/academy.ts`.
- **More than a hundred short films; every word under each film; captions; nothing plays until pressed**: `client/src/data/narrated-film-count.json` (121); PRs 681 to 683.
- **Essays and books**: `/writing`, `/books` (named without a count or an author, at James's word).
- **How to use it: one box on the home page that takes a verse or a question; the menu's doors; Start here asks where you are; Find Help at the top of every page**: `HomeFind`, the 2026-12-01 audit ("John 3" lands on the chapter), `/start`, Find Help in the top bar.
- **No account, nothing to pay to read, no pop-ups, study kept on the device**: CLAUDE.md "No membership fee ... No one is charged or blocked"; the 2026-12-01 audit ("No cookie wall, pop-up or sign-in"). Downloads carry a suggested gift that can be skipped, which is why the line says "to read".
