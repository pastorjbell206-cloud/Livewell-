# World class: one map (item 3.1), for James to decide

James, in the world-class prompt: "Propose one set of names for the whole
site, used by the menu, footer, 'where am I' line, search and the welcome
film. Show it to me as a table with your reasoning; build it only after I
approve."

**Nothing here has been built. No name on the site has been changed.**

## Where the names come from today

| Where a reader meets it | Source |
|---|---|
| The welcome film | `client/src/data/site-intro.json` (its spoken lines) |
| The top menu (header and phone menu) | `client/src/components/nav/menu.ts`: Explore, Academy, Bible Tools, Families, Churches, Essays and books (your words of 2026-11-27 and 2026-12-02); Explore's eight subjects come from `pages/preview/disciplines.ts` |
| The footer | `client/src/lib/siteCatalog.ts` `DOORS`: Bible, History, Questions, Family, Tools, Essays, About (your seven doors of 2026-11-18), each door's rooms under it |
| The "where am I" line over a page | `client/src/lib/pagePlace.ts` reading the same `DOORS` |
| Search | a main page is labelled with its place-line room or door (`resultLabel` in `pages/Search.tsx`); everything else with its library's own label from `client/public/search-index.json` ("Doctrine", "Compare the Views", "Family Devotions") or the database's category ("The Integrated Life") |
| The page's own title | the page's h1 |

So the menu follows one map, the footer and the place line follow another,
the home page's subject cards and the menu's Explore door follow a third,
and the welcome film speaks in three steps: *Know what you believe.
Understand why. Learn to live it well.*

## The table

Every place a reader is sent to, with the word each source uses for it
today (read from the live site on 2026-12-02 and from the files above), and
the one name proposed. "none" means that source does not name it.

| Place | Welcome film says | Top menu | Footer | Place line | Search labels it | Page title | **Proposed name** |
|---|---|---|---|---|---|---|---|
| Where to begin (`/start`) | "Choose Start here" | New here? Start here | none | Start here | New here? Start here | Start where you are | **Start here** |
| Everything on one page (`/explore`) | none | Explore (a door), Everything on LiveWell (a link) | Everything on LiveWell | The whole site | Everything on LiveWell | Everything on LiveWell | **Everything on LiveWell** |
| The Bible's door (`/study`) | "Begin with the Bible itself" | Bible Tools (door); Explore · Bible (a second Bible page, `/explore/bible`) | Bible | Bible | Bible | Study the Bible | **Bible** |
| The Study Bible (`/study/bible`, every chapter) | "Every chapter has notes beside it" | Read the Study Bible | Read the Study Bible | Bible; on a chapter, The Study Bible | Bible / Read the Study Bible; The Study Bible | The Study Bible | **Study Bible** (the button stays "Read the Study Bible") |
| The films (`/study/films`) | "more than a hundred short films" | Bible films (inside Bible Tools) | Bible films | Bible; on a film, Bible Explorer | Bible / Bible films; Films | Bible films | **Films** |
| How to study (`/study/how-to-study`) | none | How to study the Bible | How to study the Bible | Bible | How to study the Bible | How to study the Bible | **How to study the Bible** (the Academy program of the same name is a second place with this name: call it "Learn to study the Bible") |
| Bible reading plans (`/study/plans`) | "a plan to read the whole story in a year" | Reading plans | Reading plans | Bible | Reading plans | Bible reading plans | **Bible reading plans** (never "Plans" alone: see eight-week plans) |
| Bible background (`/resources/context`) | "what it meant to its first readers" | none (only the atlas) | Bible background | Bible | Tools / Bible background | The world the Bible was written in | **Bible background** |
| Church history (`/theology/history`) | "the church's story, told in fourteen lessons" | Explore · Church history; Academy · Church History | History | History; on a lesson, Church history · Lesson 1 of 14 | History / Church history; Church History | Church history | **Church history** ("History" alone could mean the Bible's history) |
| Creeds (`/resources/creeds`) | "the Scriptures, the creeds" | (inside Explore · Theology) | Creeds and confessions | History · Creeds and confessions | History / Creeds and confessions | The creeds and confessions of the church | **Creeds and confessions** |
| Traditions (`/theology/traditions`) | "A guide shows each tradition" | (inside Explore · Church history) | Christian traditions | History | History / Christian traditions | Christian traditions | **Christian traditions** (already one name) |
| The questions' door (`/topics`) | "the hard questions get honest answers" | Explore · Difficult questions; Explore · Apologetics | Questions | Questions | Questions / Hard questions | Hard questions | **Hard questions** |
| Honest Answers (`/answers`) | "honest answers" | (inside Explore · Difficult questions) | Honest Answers | Questions; on an answer, Honest Answers | Honest Answers | Honest answers to hard questions | **Honest Answers** |
| The case for the faith (`/questions`) | "the objection at its strongest, the evidence" | Explore · Apologetics | The case for the faith | Questions; on a piece, its area ("God, faith and reason") | The case for the faith | The case for the faith | **The case for the faith** |
| What Christians believe (`/study/bible/doctrines`) | "what Christians believe, one doctrine at a time" | Explore · Theology; Academy · What Christians Believe | What Christians believe | The Study Bible | Questions / What Christians believe; Doctrine | The Doctrines of the Bible | **What Christians believe** |
| Where Christians differ (`/theology/compare`) | none | (inside Explore · Theology) | Where Christians differ | Questions | Questions / Where Christians differ; Compare the Views | Where Christians differ | **Where Christians differ** |
| Everyday life (`/life`) | "help for prayer, rest, worry, work, marriage and parenting" | Explore · Christian living | Everyday life | Questions | Questions / Everyday life; The Integrated Life | Everyday life | **Everyday life** |
| What the Bible says, by subject (`/wisdom`) | none | (inside Explore · Christian living) | none | Questions · Everyday life | Everyday life / What the Bible says, by subject; What the Bible Says | What the Bible says, by subject | **What the Bible says, by subject** (already one name) |
| Family (`/family`) | "a devotion for your family every week of the year" | Families | Family | Family | Family / Family; Family Devotions; Family Catechism | Faith at the family table | **Family** |
| Tonight's devotion (`/family/tonight`) | none | Tonight's devotion | Tonight's devotion | Family · Tonight | Family / Tonight's devotion | (the devotion's own title) | **Tonight's devotion** (already one name) |
| The tools (`/tools`) | none | Bible Tools is a door of Bible pages whose "Everything in" link opens `/tools` | Tools | Tools | Tools / Tools and resources | Tools and resources | **Tools** |
| Eight-week plans (`/plans`) | none | Churches · Eight-week plans | Eight-week plans | Tools | Tools / Eight-week plans | Eight-week plans | **Eight-week plans** (already one name) |
| Study guides for groups (`/studyguides`) | none | Churches (the door's page); Explore · Church and leadership | Small group study guides | Tools; on a guide, Study guide for groups | Tools / Small group study guides | Small group study guides | **Small group study guides** |
| For churches (the menu's door) | none | Churches | none | none | none | none | **For churches** (a door named for who it serves, as "Family" is) |
| Downloads (`/downloads`) | none | Churches · Downloads | Downloads | Tools | Tools / Downloads | Downloads | **Downloads** (already one name) |
| The Academy (`/academy`) | "the Academy does [set the order], in sessions of about ten minutes" | Academy | none (not in the footer) | none | The LiveWell Academy; Academy | The LiveWell Academy | **Academy** |
| Tracks (`/tracks`, each session) | "sessions of about ten minutes" | Churches · Tracks | none | Bible · Tracks; Bible · How to study the Bible | How to study the Bible / Tracks; Tracks | Tracks | **Academy courses** (they are the Academy's courses; the place line becomes "Academy · <program>") |
| Essays (`/writing`) | "essays and books" | Essays and books · Essays | Essays | Essays | Essays / Essays | Essays | **Essays** |
| Books (`/books`) | "essays and books" | Essays and books · Books | About · Books | About · Books | About / Books | Books by James Bell | **Books** (under Essays and books, not About) |
| About (`/about`) | none | Essays and books · About James | About; About James | About | About / About James | James Bell | **About James** |
| Write to James (`/contact`) | none | Contact | Contact | About | About / Contact | Write to James | **Write to James** (says what you do there) |
| Find James (`/connect`) | none | Find James | Find James | About | About / Find James | Find James | **Find James** (already one name) |
| Support (`/support`) | "nothing to pay to read" | Support this work | Support this work | About | About / Support this work | Support this work | **Support this work** (already one name) |
| Find Help (`/help`) | none | Find Help | Find Help | none | Find Help | Find Help | **Find Help** (already one name) |
| My Library (`/my-library`) | none | My Library | My Library | Tools (eyebrow) | My Library | My Library | **My Library** (drop the "Tools" over its title) |
| The home page's three steps | "Know what you believe. Understand why. Learn to live it well." | none | none | none | none | 1 Know what you believe / What Christians believe; 2 Understand why / Church history; 3 Learn to live it well / Everyday life | **Keep the film's three steps word for word**, each opening the door named under it |

## The proposed map (the top of the site)

One list, read by the header, the phone menu, the footer's columns, the
first word of every place line, and search's labels, so a reader who sees
"Hard questions · Honest Answers" over a page finds "Hard questions" in the
menu and "Honest Answers" inside it.

| Door | What is inside it (rooms, each a page that exists today) | Which step of the film |
|---|---|---|
| **Bible** | Study Bible · How to study the Bible · Search the Bible · Bible reading plans · Bible background · Bible Explorer | Know what you believe |
| **Films** | Every film, by series (the library's own shelves) | "You can read, or you can watch" |
| **Academy** | The five levels · Faith for Teenagers · Faith at Home · What I've learned | "If you'd like someone to set the order" |
| **Church history** | The course · The people · The timeline · Creeds and confessions · Christian traditions · How culture reads the Bible | Understand why |
| **Hard questions** | Honest Answers · The case for the faith · For skeptics · What Christians believe · Where Christians differ | Know what you believe; Understand why |
| **Everyday life** | What the Bible says, by subject · Everyday life guides · How-to guides · Tools · Eight-week plans | Learn to live it well |
| **Family** | Tonight's devotion · All family devotions · The family catechism · Family reading plans | Learn to live it well |
| **Essays and books** | Essays · Books · About James · Find James · Write to James · Support this work | "When you want to go further" |

Beside the doors, as today: **Start here**, **Find Help** (always in the
header), search, **My Library**, **Everything on LiveWell**, and **For
churches** (small group study guides, booklets for church leaders, downloads,
speaking), which is a door of the menu today and would move to the footer's
foot and to /explore.

### Why this map

1. **It is the film's own order.** The welcome film is the first thing a
   stranger is offered on the home page. It walks Bible, what
   Christians believe, the church's story and the hard questions, then
   everyday life and the family, then films, the Academy, essays and books.
   The doors read in the same order, so the film is a tour of the menu.
2. **Every word is one a newcomer already has.** "Bible", "Films",
   "Church history", "Hard questions", "Everyday life", "Family". None is a
   container word whose contents must be guessed: today "Explore" holds
   eight subjects, "Bible Tools" holds the Study Bible and the films (and its
   "Everything in" link opens the tools page), and "Tools" (in the footer)
   holds the study guides and downloads.
3. **It fixes the measured problems.** Films get a door (task 3 had no word
   to follow). The Academy enters the footer and the place line (it is in
   neither). Tracks stop sitting under "Bible · How to study the Bible". Books
   move beside the essays, where the menu already put them.
4. **It keeps your decisions where it can.** Academy and "Essays and books"
   are your menu words. Bible and Family are your catalogue's doors. Hard
   questions, Church history and Everyday life are the titles the door pages
   already carry. Find Help, Start here and every room name inside the doors
   stay as they are.
5. **It is eight doors.** That is two more than the menu has today and one
   more than the footer. Whether eight fit the laptop header beside Find
   Help, search and Subscribe was not checked; if not, the header shows the
   phone menu at a wider width. On a phone it is a list, and the eight should come
   **before** the pictures (today the doors start below eight pictures, at
   y 925 in an 844 px screen).

### What you give up, and the smaller alternative

This map retires two words you chose for the menu: **Explore** (its eight
subjects become the doors themselves, and "Everything on LiveWell" stays one
link away) and **Churches** (it becomes "For churches", beside the doors). If
you would rather keep your menu exactly as it is, the smaller alternative is
to make the footer, the place line and search read the menu instead: the
place line would say "Explore · Church history" and "Bible Tools · Study
Bible", and three things would still need a word changed for the menu to
carry them ("Bible Tools" holds the Bible, not tools; the 28 tools have no
door; the Academy's tracks sit under Churches). That is less change, and it
leaves those three mismatches.

## When you approve, what changes

Nothing below is done. Once you choose:

- `client/src/lib/siteCatalog.ts`: the doors and their names (one file; the
  footer, the place line, search's labels for main pages, /explore and each
  door's "Everything in" read it).
- `client/src/components/nav/menu.ts`: the menu reads the same doors instead
  of its own list.
- `client/src/lib/pagePlace.ts`: tracks placed under Academy; the tools'
  groups under Everyday life.
- `client/public/search-index.json` (rebuilt by `pnpm run search:index`):
  the library labels that differ ("Doctrine" to "What Christians believe",
  "Compare the Views" to "Where Christians differ").
- The page titles that differ from their door, only if you want them to
  match (Study the Bible, Faith at the family table, Tools and resources,
  The Doctrines of the Bible, James Bell on /about): each is a line of your
  wording and a search title, so each is your call, listed and not assumed.
- The welcome film's words do not change: the map is built to its words.
- Tests that hold the current shape (`site-structure.test.ts`,
  `siteNav.test.tsx`, `pagePlace.test.ts`) change with it.
