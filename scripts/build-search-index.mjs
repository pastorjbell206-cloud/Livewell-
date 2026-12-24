#!/usr/bin/env node
/**
 * build-search-index.mjs
 *
 * Writes client/public/search-index.json: the sources on-site search (/search)
 * reads that are too large, or too scattered, to fetch whole when a reader
 * types a question. The wisdom topics alone are 700 KB in full; search needs
 * only each one's name, the words people use for it, and a line to show.
 *
 *   Wisdom topics        client/public/wisdom/topics.json      -> /wisdom/<id>
 *   Wisdom in depth      client/public/wisdom/deep/<id>.json   -> /wisdom/<id>#misread, #whole, #differ
 *   Honest Answers       client/src/data/answers.ts            -> /answers/<slug>
 *   Short answers        client/public/theology/questions.json -> /theology/questions#<id>
 *   Family devotions     client/public/family-devotions*.json  -> /family/devotions/<id> (every live strand)
 *   Family Catechism     client/public/family-catechism.json   -> /family/catechism
 *   Christ and the Nation client/public/nation/<slug>.json     -> /nation/<slug>
 *   Main pages           MAIN_PAGES below                      -> the hubs, by their plain names
 *   The Study Bible      bible/books.json + notes/<book>/intro.json, bible/guides, the story's acts
 *   Tracks               client/public/tracks/index.json       -> /tracks/<slug>, /tracks/<slug>/<n>
 *   Doctrine             bible/doctrines.json                  -> /study/bible/doctrines/<id>
 *   Compare the Views    theology/index.json                   -> /theology/doctrine/<slug>
 *   Church History       theology/church-history-*.json        -> /theology/history#<person-, council-, heresy-><name>
 *   Seasonal devotions   client/public/family-seasonal.json    -> /family/devotions?tab=<set>&day=<n>
 *   Films                client/src/data/narrated-film-library.json, remakes.json -> <page>#film, /study/films/watch/<slug>
 *
 * A visitor who types the name of a section ("church history", "family
 * devotions", "study bible") must be handed that section. Until 2026-11 the
 * index held only the entries inside the sections, so the search answered
 * with whatever essay or tool happened to share a word
 * (docs/work/audit-2026-11/technical.md, T2).
 *
 * Apart from MAIN_PAGES, nothing here is written copy: every title and line
 * is read from the source the page itself renders. The rewritten essays are
 * searched from essayOverrides.generated.ts, the tools from the /tools
 * registry (pages/Search.tsx), and the other libraries from their own
 * manifests (lib/catalog.ts), so none of those is repeated here.
 *
 * Run with tsx, because Honest Answers is a TypeScript data module:
 *   pnpm run search:index            write the index
 *   pnpm run search:index --check    exit 1 if the index is stale (a CI gate)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { devotionsIn } from "./lib/family-devotion-file.mjs";
import { STRANDS } from "./lib/family-index.mjs";
import { loadQuestions } from "./lib/questions.mjs";
import { supportSearchPages } from "./lib/giving.mjs";

import { ANSWERS } from "../client/src/data/answers.ts";
import { QUESTION_GROUPS } from "../client/src/data/questionGroups.ts";

/**
 * The pages made for one question, "is it true?" (askedIfTrue in
 * client/src/lib/siteSearch.ts): /skeptics first (1), the answers of the
 * Honest Answers group "Is it true?" (2), the skeptic's track (3).
 */
const TRUE_GROUP = QUESTION_GROUPS.find((g) => g.id === "true");
const TRUE_ANSWERS = new Set(TRUE_GROUP?.answers ?? []);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "client/public");
export const OUT = "client/public/search-index.json";

/** Where a weekly devotion opens: its own page (The Table, U17). */
const devotionHref = (id) => `/family/devotions/${id}`;

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(PUB, rel), "utf8"));
const str = (x) => (typeof x === "string" ? x.trim() : "");

/**
 * A line short enough to show under a result: whole sentences up to about
 * 200 characters, or, when that leaves too little ("No."), the text cut at a
 * word break.
 */
export function clip(text, max = 200) {
  const s = str(text).replace(/\s+/g, " ");
  if (s.length <= max) return s;
  let out = "";
  for (const sentence of s.match(/[^.?!]+[.?!]+(?=\s|$)|[^.?!]+$/g) ?? []) {
    if ((out + sentence).length > max) break;
    out += sentence;
  }
  if (out.trim().length >= 60) return out.trim();
  const cut = s.slice(0, max + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}

function wisdom() {
  return readJson("wisdom/topics.json").topics.map((t) => ({
    title: str(t.label),
    blurb: clip(t.framing),
    keywords: (t.keywords ?? []).map(str).filter(Boolean).join(" · "),
    href: `/wisdom/${t.id}`,
  }));
}

/**
 * The deep sections of a topic written in full (wisdom/deep/<id>.json), each
 * opening at its own section of /wisdom/<id>: the often-misread verses (found
 * by the saying people quote, such as "spare the rod"), what the whole Bible
 * says, and where Christians differ. A topic not yet written in full adds
 * nothing.
 */
function wisdomDeep() {
  const dir = path.join(PUB, "wisdom/deep");
  if (!fs.existsSync(dir)) return [];
  const labels = new Map(readJson("wisdom/topics.json").topics.map((t) => [t.id, str(t.label)]));
  const sayings = (s) => [...str(s).matchAll(/“([^”]+)”/g)].map((m) => m[1]);
  const many = (n, one, more) => (n > 1 ? more : one);
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .flatMap((f) => {
      const d = readJson(`wisdom/deep/${f}`);
      const label = labels.get(d.id);
      if (!label) return [];
      const href = `/wisdom/${d.id}`;
      const out = [];
      const misread = d.misread ?? [];
      if (misread.length) {
        const refs = misread.map((m) => str(m.ref));
        const n = refs.length;
        out.push({
          title: `${label}: often misread`,
          blurb: `${refs.join("; ")}: how ${many(n, "it is", "they are")} often taken, and what ${many(n, "it says", "they say")} where ${many(n, "it stands", "they stand")}.`,
          facet: "Often misread",
          keywords: `misread misused verse out of context ${refs.join(" ")} ${misread.flatMap((m) => sayings(m.taken)).join(" ")}`.trim(),
          href: `${href}#misread`,
        });
      }
      out.push({
        title: `${label}: what the whole Bible says`,
        blurb: clip((d.whole ?? [])[0]),
        facet: "The whole Bible",
        keywords: `what does the bible say ${(d.passages ?? []).map((p) => str(p.ref)).join(" ")}`,
        href: `${href}#whole`,
      });
      if (d.differ) {
        out.push({
          title: `${label}: where Christians differ`,
          blurb: clip(d.differ.share),
          facet: "Where Christians differ",
          keywords: `christians disagree views denominations ${(d.differ.views ?? []).map((v) => str(v.name)).join(" ")}`,
          href: `${href}#differ`,
        });
      }
      return out;
    });
}

function answers() {
  return ANSWERS.map((a) => ({
    title: str(a.question),
    blurb: clip(a.paragraphs?.[0]),
    // The essay's title and address carry the plain name of the subject
    // ("trinity", "inerrancy") when the question itself does not use the word.
    // An answer in "Is it true?" carries the group's name, as /answers files it.
    keywords: `${str(a.essayTitle)} ${str(a.essaySlug).replace(/-/g, " ")} ${str(a.askedAs)}${TRUE_ANSWERS.has(a.slug) ? ` ${str(TRUE_GROUP.name)}` : ""}`.trim(),
    href: `/answers/${a.slug}`,
    ...(TRUE_ANSWERS.has(a.slug) ? { lead: 2 } : {}),
  }));
}

/** The short answers on /theology/questions; each opens at its own place there. */
function shortAnswers() {
  return readJson("theology/questions.json").questions.map((q) => ({ title: q.question, href: `/theology/questions#${q.id}`, blurb: clip(q.shortAnswer) }));
}

/** The questions library's live pieces (scripts/lib/questions.mjs); a pending piece is never searched. */
function questions() {
  return loadQuestions(ROOT).areas.flatMap((a) => [
    // A live area's own page, by its title and the line the room shows.
    ...(a.live && a.page ? [{ title: str(a.title), blurb: str(a.line || ""), keywords: "case for the faith apologetics", href: `/questions/${a.slug}` }] : []),
    ...a.pieces.filter((p) => p.live).map((p) => ({
      title: str(p.question),
      blurb: clip(p.shortAnswer),
      keywords: `${str(a.title)} ${(p.claims || []).map((c) => str(c.claim)).join(" ")}`.trim(),
      href: `/questions/${a.slug}/${p.slug}`,
    })),
  ]);
}

/**
 * The site's main pages, by the plain names a visitor types. `keywords` are
 * the other words people use for the page; they are matched, never shown.
 * Each line says only what the page holds. A page that is added, renamed or
 * retired changes here (validate-links.mjs checks every address).
 */
const MAIN_PAGES = [
  { title: "Explore the Bible", href: "/explore/bible", blurb: "Read every book of the Bible with notes beside the text, watch the Bible films, explore the atlas and background guides, and learn how to study a passage.", keywords: "bible discipline explore" },
  { title: "Explore theology", href: "/explore/theology", blurb: "What Christians confess, where faithful churches differ on baptism, the Supper and more, the glossary of the faith, and the creeds in full.", keywords: "theology discipline explore" },
  { title: "Explore church history", href: "/explore/history", blurb: "Church history told in order: a course from the apostles to today, the people, the councils, the Christian traditions and a timeline of two thousand years.", keywords: "church history discipline explore" },
  { title: "Explore apologetics", href: "/explore/apologetics", blurb: "The case for the Christian faith weighed fairly: the resurrection, the reliability of the Bible, science and God, with the objections stated at full strength.", keywords: "apologetics discipline explore" },
  { title: "Explore Christianity and culture", href: "/explore/culture", blurb: "How every age and place has read the Bible, Christ and the nation, and the wrongs done inside the church and out, faced honestly.", keywords: "christianity and culture discipline explore" },
  { title: "Explore the difficult questions", href: "/explore/questions", blurb: "Honest answers to the hardest questions: suffering, hell, doubt, the silence of God, and what happens after death, answered without hurry.", keywords: "difficult questions discipline explore" },
  { title: "Explore Christian living", href: "/explore/living", blurb: "Marriage, work, money, grief, anxiety and prayer: what the Bible says by subject, step-by-step guides, and essays on the questions of ordinary life.", keywords: "christian living discipline explore" },
  { title: "Explore church and leadership", href: "/explore/church", blurb: "Bible studies for small groups with leader guides, booklets on elders and church government, and reading plans for a church to walk together.", keywords: "church and leadership discipline explore" },
  { title: "The Study Bible", href: "/study/bible", blurb: "Every book and chapter of the Bible, with study notes and the Hebrew and Greek beneath each word.", keywords: "study bible read scripture books chapters notes hebrew greek who wrote the bible" },
  { title: "Study the Bible: where to start", href: "/study", blurb: "The Study Bible, church history, the creeds, and guides to reading Scripture in the world it was written in.", keywords: "bible study learn start begin how to read the bible" },
  { title: "Bible Explorer", href: "/study/explorer", blurb: "The whole Bible as one story on one illustrated map, for ages 7 to 16.", keywords: "kids children teens youth young people bible map pictures story of the bible for kids teenagers illustrated explorer" },
  { title: "Paul's travels", href: "/study/explorer/pauls-travels", blurb: "A map of Acts that draws itself: Paul's three trips and the voyage to Rome, place by place, and the churches he wrote to.", keywords: "paul apostle missionary trips map acts travels voyage rome shipwreck malta churches planted letters galatia philippi corinth ephesus kids teens explorer" },
  { title: "Abraham's road", href: "/study/explorer/abrahams-road", blurb: "A map of Genesis that draws itself: Abraham from Ur to Haran and into Canaan, down to Egypt and back, Hebron, Beersheba and the land of Moriah.", keywords: "abraham abram map genesis ur haran canaan egypt bethel shechem hebron beersheba moriah isaac patriarchs kids teens explorer" },
  { title: "Watch and learn", href: "/study/explorer#watch", blurb: "Short moving pictures for ages 7 to 16: the whole Bible's story, big ideas, what we believe, and good questions.", keywords: "kids children teens video animation animated explainer moving pictures films watch bible explorer" },
  { title: "The whole Bible in two minutes", href: "/study/explorer/watch/bible-two-minutes", blurb: "The whole story of the Bible, from creation to the new creation, drawn as one road in nine pictures.", keywords: "kids children teens bible overview summary story animation video watch explorer" },
  { title: "The Holy Spirit through the Bible", href: "/study/explorer/watch/holy-spirit", blurb: "The Holy Spirit from the first page of the Bible to the last, in eight moving pictures.", keywords: "kids children teens holy spirit pentecost dove animation video watch explorer" },
  { title: "God with his people", href: "/study/explorer/watch/god-with-his-people", blurb: "One light followed from the garden to the tent, the temple, Jesus, the church and the city, in nine moving pictures.", keywords: "kids children teens tabernacle temple presence glory dwelling god with us animation video watch explorer" },
  { title: "Who God is: Father, Son and Holy Spirit", href: "/study/explorer/watch/who-god-is", blurb: "One God in three persons, in eight moving pictures, and why the usual pictures break.", keywords: "kids children teens trinity three in one father son holy spirit animation video watch explorer" },
  { title: "Why did Jesus die?", href: "/study/explorer/watch/why-jesus-died", blurb: "What happened at the cross, and the Bible's own pictures of what it did, in eight moving pictures.", keywords: "kids children teens cross atonement passover lamb ransom forgiveness animation video watch explorer" },
  { title: "How salvation works", href: "/study/explorer/watch/how-salvation-works", blurb: "The good news of Jesus in nine moving pictures: grace, faith and new life.", keywords: "kids children teens gospel saved salvation grace faith forgiveness animation video watch explorer" },
  { title: "The Bible in a minute", href: "/study/explorer/watch/bible-in-a-minute", blurb: "The whole Bible as one story, short enough to share, in eight moving pictures along one road.", keywords: "bible overview summary story short video share facebook minute animation watch explorer" },
  { title: "The gospel in a minute", href: "/study/explorer/watch/gospel-in-a-minute", blurb: "The good news of Jesus in seven moving pictures, short enough to share.", keywords: "gospel good news saved salvation grace faith short video share facebook minute animation watch explorer" },
  { title: "Does God exist?", href: "/study/explorer/watch/does-god-exist", blurb: "Why is there anything at all? The argument from contingency in six moving pictures: what it shows, and what it does not.", keywords: "does god exist is god real proof evidence contingency something rather than nothing video animation watch explorer" },
  { title: "Who made God?", href: "/study/explorer/watch/who-made-god", blurb: "A child's honest question, taken seriously in six moving pictures.", keywords: "kids children teens who made god where did god come from eternal animation video watch explorer" },
  { title: "How the 66 books fit together", href: "/study/explorer/watch/sixty-six-books", blurb: "The Bible as a library of sixty-six books, sorting itself onto its shelves in seven moving pictures.", keywords: "kids children teens books of the bible library old testament new testament law history poetry prophets gospels letters animation video watch explorer" },
  { title: "What the church is", href: "/study/explorer/watch/the-church", blurb: "The church as people, one body, living stones and a family, gathered and sent, in seven moving pictures.", keywords: "kids children teens church body of christ living stones fellowship baptism animation video watch explorer" },
  { title: "Did Jesus really come back to life?", href: "/study/explorer/watch/did-jesus-come-back-to-life", blurb: "The case for the resurrection, told honestly for young readers in seven moving pictures.", keywords: "kids children teens resurrection easter empty tomb rose from the dead is it true evidence animation video watch explorer" },
  { title: "Why do bad things happen?", href: "/study/explorer/watch/why-bad-things-happen", blurb: "An honest answer about pain and suffering for young readers, in eight moving pictures.", keywords: "kids children teens suffering pain evil why does god allow bad things sad grief animation video watch explorer" },
  { title: "Is the Bible true?", href: "/study/explorer/watch/is-the-bible-true", blurb: "How the Bible was copied, what can be checked, and what that proves, in eight moving pictures.", keywords: "kids children teens can we trust the bible manuscripts copies dead sea scrolls reliable evidence animation video watch explorer" },
  { title: "The Holy Spirit in a believer", href: "/study/explorer/watch/spirit-in-a-believer", blurb: "What the Holy Spirit does in everyone who belongs to Jesus, in seven moving pictures.", keywords: "kids children teens holy spirit fruit of the spirit gifts vine branches adoption prayer animation video watch explorer" },
  { title: "Creation and the image of God", href: "/study/explorer/watch/image-of-god", blurb: "God made everything out of nothing, and every person in his image, in seven moving pictures.", keywords: "kids children teens creation image of god made in gods image human worth dignity genesis animation video watch explorer" },
  { title: "What sin is", href: "/study/explorer/watch/what-sin-is", blurb: "What sin is, what it breaks, and the God who comes looking, in six moving pictures.", keywords: "kids children teens sin fall wrong forgiveness guilt sorry genesis 3 animation video watch explorer" },
  { title: "Who Jesus is", href: "/study/explorer/watch/who-jesus-is", blurb: "Jesus, fully God and fully man in one person, in seven moving pictures.", keywords: "kids children teens who is jesus son of god incarnation fully god fully man christmas word became flesh animation video watch explorer" },
  { title: "Prayer", href: "/study/explorer/watch/prayer", blurb: "What prayer is, and what to do when an answer is slow, in seven moving pictures.", keywords: "kids children teens prayer how to pray lords prayer our father unanswered prayer thank you sorry animation video watch explorer" },
  { title: "Baptism and the Lord's Supper", href: "/study/explorer/watch/baptism-and-supper", blurb: "What every church shares in baptism and the Lord's Supper, and where churches differ, in seven moving pictures.", keywords: "kids children teens baptism lords supper communion eucharist bread cup sacraments ordinances infant baptism animation video watch explorer" },
  { title: "The life to come", href: "/study/explorer/watch/life-to-come", blurb: "What Christians believe about dying, the resurrection and a world made new, in seven gentle moving pictures.", keywords: "kids children teens death dying heaven resurrection new creation grief life after death animation video watch explorer" },
  { title: "Why are there so many churches?", href: "/study/explorer/watch/so-many-churches", blurb: "How one church became many, and the root they still share, in seven moving pictures.", keywords: "kids children teens denominations catholic orthodox protestant reformation 1054 1517 church history animation video watch explorer" },
  { title: "The resurrection", href: "/study/explorer/watch/the-resurrection", blurb: "What Christians believe happened on the third day, and what it means, in seven moving pictures.", keywords: "kids children teens resurrection easter empty tomb risen jesus firstfruits body raised animation video watch explorer" },
  { title: "The Bible: how we got it", href: "/study/explorer/watch/the-bible", blurb: "Many writers, scrolls copied by hand, the first books and translation, in seven moving pictures.", keywords: "kids children teens how we got the bible who wrote the bible scrolls manuscripts copies canon translation codex animation video watch explorer" },
  { title: "The king", href: "/study/explorer/watch/the-king", blurb: "From the shepherd king and the promise to David to Jesus and the kingdom of God, in seven moving pictures.", keywords: "kids children teens king david messiah son of david kingdom of god throne crown palm sunday animation video watch explorer" },
  { title: "Does God still love me when I do wrong?", href: "/study/explorer/watch/love-when-i-do-wrong", blurb: "Jesus' story of the lost son, and the father who ran, in seven moving pictures.", keywords: "kids children teens does god still love me sin guilt forgiveness prodigal son lost son grace sorry animation video watch explorer" },
  { title: "Promises that build: the covenants", href: "/study/explorer/watch/covenant", blurb: "Noah, Abraham, Sinai, David and the new covenant, each built on the one before, in seven moving pictures.", keywords: "kids children teens covenant covenants promise promises noah rainbow abraham sinai david new covenant last supper cup animation video watch explorer" },
  { title: "Sacrifice and the Lamb", href: "/study/explorer/watch/the-lamb", blurb: "From the garden's covering and the Passover to the Lamb of God and the Lamb on the throne, in seven moving pictures.", keywords: "kids children teens sacrifice lamb lamb of god passover day of atonement altar isaac ram scapegoat atonement animation video watch explorer" },
  { title: "Exile and coming home", href: "/study/explorer/watch/exile-and-home", blurb: "Far from home and brought back, from the garden to the city whose gates are never shut, in seven moving pictures.", keywords: "kids children teens exile home homecoming babylon egypt exodus return strangers foreigners far from god animation video watch explorer" },
  { title: "The kingdom of God", href: "/study/explorer/watch/kingdom-of-god", blurb: "A mustard seed that becomes a tree: the kingdom come near in Jesus, already and not yet, in seven moving pictures.", keywords: "kids children teens kingdom of god kingdom of heaven mustard seed parable already not yet your kingdom come animation video watch explorer" },
  { title: "Why can't I see God?", href: "/study/explorer/watch/why-cant-i-see-god", blurb: "Why no one can see God with their eyes, and how he has made himself known, most clearly in Jesus, in seven moving pictures.", keywords: "kids children teens why cant i see god invisible god is spirit hidden hiddenness how do we know god is real animation video watch explorer" },
  { title: "What happens when we die?", href: "/study/explorer/watch/when-we-die", blurb: "A gentle answer: death is real and sad, not the end for those who belong to Jesus, and grief with hope, in seven moving pictures.", keywords: "kids children teens what happens when we die death dying heaven grief funeral loss resurrection hope animation video watch explorer" },
  { title: "Why does God seem silent sometimes?", href: "/study/explorer/watch/god-silent", blurb: "David's How long?, Elijah and the still, small voice, and Jesus' cry from the cross, in seven moving pictures.", keywords: "kids children teens why is god silent unanswered prayer god feels far away lament psalm 13 elijah still small voice animation video watch explorer" },
  { title: "Are science and the Bible enemies?", href: "/study/explorer/watch/science-and-the-bible", blurb: "Faith and science: the old war story, two kinds of question, and where Christians disagree, in seven moving pictures.", keywords: "kids children teens science and the bible faith and science creation evolution age of the earth galileo scientists who believed animation video watch explorer" },
  { title: "The story of the Bible", href: "/study/bible/story", blurb: "The whole Bible as one story, told in eleven acts.", keywords: "storyline overview big picture summary of the bible" },
  { title: "What the Bible teaches", href: "/study/bible/doctrines", blurb: "The main teachings of the faith, each followed through the chapters that teach it.", keywords: "doctrine doctrines theology beliefs" },
  { title: "Guides to reading the Bible", href: "/study/bible/guides", blurb: "Short guides to what the Bible is, how it came to us, and how to read it.", keywords: "how to read the bible who wrote the bible canon translations" },
  { title: "Read the whole story in 2027", href: "/study/bible/guides/whole-story-2027", blurb: "A plan for reading through the Bible's story in a year.", keywords: "reading plan bible in a year daily" },
  { title: "Bible reading plans", href: "/study/plans", blurb: "Every reading plan in one place, by length and by who is reading.", keywords: "reading plan reading plans bible in a year new testament psalms daily family devotional schedule" },
  { title: "The LiveWell Academy", href: "/academy", blurb: "A free Bible academy in five levels: from first opening the Bible to understanding it whole, knowing what Christians believe and why, and explaining it to others. Short sessions, your progress kept, certificates (unaccredited).", keywords: "academy bible school bible college course courses curriculum program programs class classes learn the bible from the beginning certificate certificates certification online bible course free beginner new believer teens teenagers skeptic how to study the bible theology church history" },
  { title: "What I've learned", href: "/academy/learned", blurb: "Your Academy record: the sessions you have done, your own answers, and your certificates, kept on this device.", keywords: "academy progress record my answers certificates what i've learned" },
  { title: "Tracks", href: "/tracks", blurb: "Short sessions in order, with your place kept: for someone new to faith, for the skeptic, for someone who has stepped back, for going deeper in study, history and doctrine, for a parent leading a family, and through the Gospel of Mark a chapter at a time.", keywords: "family parents parenting children kids teenagers home table family devotions catechism tracks track discipleship pathway pathways steps step by step sessions lessons course new believer new christian first steps follow jesus group guide skeptic skeptical doubter apologetics stepped back left the church leaving church church hurt deconstruction deconstructing go deeper going deeper bible study how to study doctrine creeds church history theology gospel of mark bible study chapter by chapter leader's guide small group printable" },
  { title: "How to study the Bible", href: "/study/how-to-study", blurb: "Seven steps that work on any chapter, and a guided study that takes you through them one screen at a time.", keywords: "how to study the bible bible study method steps inductive observe interpret apply guided study" },
  { title: "Church history", href: "/theology/history", blurb: "The story of the church from the apostles to now: its eras, its people, its councils, and the false teachings it answered.", keywords: "history of the church christian history timeline early church fathers reformation councils" },
  { title: "Compare the views", href: "/theology/compare", blurb: "The doctrines Christians debate, with each view set side by side.", keywords: "doctrine comparison debated views positions denominations differences" },
  { title: "Theology glossary", href: "/theology/glossary", blurb: "The words theology uses, each defined plainly.", keywords: "dictionary terms definitions meaning words" },
  { title: "Creeds and confessions", href: "/resources/creeds", blurb: "The creeds and confessions of the church, with where each came from.", keywords: "apostles creed nicene creed confession of faith" },
  { title: "The Bible in its context", href: "/resources/context", blurb: "Guides to the world each part of the Bible was written in.", keywords: "background culture history context guides" },
  { title: "Study guides for groups", href: "/studyguides", blurb: "Downloadable study guides and pastor resources from LiveWell Publishing. Individual PDF and church license prices are staged for review.", keywords: "small group bible study sunday school class discussion study guide pastor handbook download pdf" },
  { title: "Everything on LiveWell", href: "/explore", blurb: "Every door, room and tool on LiveWell, on one page.", keywords: "everything site map all pages index directory list what is on this site" },
  { title: "New to faith? Start here", href: "/start", blurb: "Where to begin if you are new to the faith or coming back to it.", keywords: "start here new christian beginner begin discipleship first steps coming back where to start" },
  // Its keywords are the page's own words: its title, James's line, the case it tests and the first questions it lists.
  { title: "For skeptics", href: "/skeptics", blurb: "Where to start if you do not believe, or are not sure.", keywords: "skeptic skeptics atheist is it true is christianity true test the case weigh the case does god exist did the resurrection happen what if christianity is wrong first questions", lead: 1 },
  { title: "Topics: the hard questions", href: "/topics", blurb: "The hard questions of faith, each with the answers, plans and tools that go with it.", keywords: "topics questions subjects issues" },
  { title: "Honest Answers", href: "/answers", blurb: "Short, direct answers to the questions people ask about the Christian faith.", keywords: "questions answers faq doubt objections apologetics" },
  { title: "What the Bible says", href: "/wisdom", blurb: "What Scripture says about the things people face, one subject to a page.", keywords: "bible verses about topics what does the bible say" },
  { title: "The Wisdom Books Explorer", href: "/tools/wisdom-books", blurb: "Every verse of Proverbs gathered under twenty themes, of Ecclesiastes under sixteen and of the Letter of James under thirteen, a chapter for each day of the month, and the Study Bible's notes beside each chapter.", keywords: "proverbs by theme topic a chapter a day proverbs 31 days wisdom literature sayings fool sluggard tongue ecclesiastes vanity meaningless hevel teacher under the sun james faith and works faith without deeds trials tongue" },
  { title: "Pray the Psalms", href: "/tools/pray-the-psalms", blurb: "Find a psalm for how you are today, for morning and evening, or from all 150, and pray it slowly, with a guide drawn from the Study Bible's notes.", keywords: "psalms prayer pray a psalm lament praise thanksgiving psalm for anxiety grief fear sleepless morning evening prayer psalm a day psalter" },
  { title: "Eight-week plans", href: "/plans", blurb: "Plans that take one need a week at a time for eight weeks.", keywords: "plan plans weekly 8 week" },
  { title: "Self-checks", href: "/assessments", blurb: "Every self-check on the site in one place.", keywords: "assessment assessments quiz test inventory self-checks self checks" },
  { title: "Tools and resources", href: "/tools", blurb: "Every tool on the site, in one list.", keywords: "tools planners builders generators" },
  { title: "How-to guides", href: "/how-tos", blurb: "Step-by-step guides for the practices of the Christian life.", keywords: "how to guide guides practical steps" },
  { title: "Terms of Use and Refunds", href: "/terms", blurb: "A full refund within 60 days on anything bought from LiveWell, for any reason, and the terms of use for the site.", keywords: "refund refunds money back return cancel purchase order policy terms" },
  { title: "Downloads and PDFs", href: "/downloads", blurb: "Everything on the site that can be printed or saved.", keywords: "download pdf print printable booklet ebook ebooks epub free books" },
  { title: "All resources", href: "/resources", blurb: "Everything to use, on one page.", keywords: "resources library everything" },
  { title: "Find Help", href: "/help", blurb: "Help for a hard season, starting from what you are facing.", keywords: "help hard season struggling care support" },
  { title: "For families", href: "/family", blurb: "Tonight's devotion, a year of devotions, the catechism, and family reading plans.", keywords: "family devotions kids children parents parenting home household" },
  { title: "Tonight's family devotion", href: "/family/tonight", blurb: "The devotion for tonight, ready to read at the table.", keywords: "family devotions tonight at the table kids children dinner" },
  { title: "A year of family devotions", href: "/family/devotions", blurb: "Every family devotion, week by week, with the sets for Thanksgiving, Advent and Holy Week.", keywords: "family devotions list weekly advent christmas thanksgiving holy week easter kids children" },
  { title: "The family catechism", href: "/family/catechism", blurb: "Questions and answers for teaching the faith at home.", keywords: "catechism questions answers kids children memorize teach" },
  { title: "Family reading plans", href: "/family/reading-plans", blurb: "Plans for reading the Bible together as a family.", keywords: "family bible reading plan kids children" },
  { title: "Essays", href: "/writing", blurb: "The essays of James Bell.", keywords: "essays articles writing blog posts james bell" },
  { title: "Books", href: "/books", blurb: "Books by James Bell from LiveWell Publishing. The End of Christian America and A Higher Allegiance lead. Kindle and paperback wait on Amazon.", keywords: "books author james bell james c bell book the end of christian america a higher allegiance blind spots why believe kindle paperback" },
  { title: "About James", href: "/about", blurb: "Who James Bell is, and why he writes.", keywords: "about james bell author bio who is" },
  { title: "Contact", href: "/contact", blurb: "Write to James.", keywords: "contact email message reach get in touch james bell" },
  { title: "Find James", href: "/connect", blurb: "Everything James does, in one place: ENDS (Ends of the Earth Initiative), his Substack, Facebook, his books, speaking, and how to write to him.", keywords: "connect follow social media facebook substack ends initiative ends of the earth missions shepherds books speaking contact find james bell" },
  { title: "Subscribe", href: "/subscribe", blurb: "New writing by email.", keywords: "subscribe newsletter email sign up substack" },
  { title: "Speaking", href: "/speaking", blurb: "Invite James to speak.", keywords: "speaking speaker invite preach event conference james bell" },
  { title: "LiveWell on your phone", href: "/app", blurb: "Put LiveWell on your phone or computer and open it from an icon. The same site, free.", keywords: "app install download phone iphone android home screen computer desktop mac windows icon" },
  { title: "My Library", href: "/my-library", blurb: "What you have saved and started, kept on this device.", keywords: "saved bookmarks my library progress continue" },
];

/**
 * Every tool's one name, by address, read as text from client/src/lib/toolsList.ts
 * (each entry keeps id, name, ... href on their own lines). A main page that
 * is a tool is indexed under the tool's name, so search and the tools page agree.
 */
export function toolNames() {
  const src = fs.readFileSync(path.join(ROOT, "client/src/lib/toolsList.ts"), "utf8");
  const names = new Map();
  for (const m of src.matchAll(/\{\s*id: "[^"]+",\s*name: "([^"]+)",[\s\S]*?href: "([^"]+)",/g)) names.set(m[2], m[1]);
  return names;
}

/**
 * Every door's, room's and page's one name, by address, read as text from
 * client/src/lib/siteCatalog.ts (each entry on one line: id, name, line,
 * href). A main page is indexed under the name the menus give it.
 */
export function catalogNames() {
  const src = fs.readFileSync(path.join(ROOT, "client/src/lib/siteCatalog.ts"), "utf8");
  const names = new Map();
  for (const m of src.matchAll(/\{\s*id: "[^"]+", name: "([^"]+)", line: "[^"]*", href: "([^"]+)"/g)) if (!names.has(m[2])) names.set(m[2], m[1]);
  return names;
}

/**
 * Every door's, room's and page's own entry in the catalogue (name, line,
 * address), in the file's order: a page on this site, not a tab of one
 * (/tools#study) and not another site.
 */
export function catalogEntries() {
  const src = fs.readFileSync(path.join(ROOT, "client/src/lib/siteCatalog.ts"), "utf8");
  const seen = new Set();
  const out = [];
  for (const m of src.matchAll(/\{\s*id: "[^"]+", name: "([^"]+)", line: "([^"]*)", href: "(\/[^"#]*)"/g)) {
    if (seen.has(m[3])) continue;
    seen.add(m[3]);
    out.push({ title: m[1], blurb: m[2], href: m[3] });
  }
  return out;
}

/**
 * The hubs: MAIN_PAGES, each under its catalogue or tool name, and then every
 * page the catalogue lists that MAIN_PAGES and the tools list do not (the
 * tools are searched from their own registry), under its catalogue name and
 * line. So a door, a room or a page inside one is found by its name the day
 * it joins the menus, with no second list to keep.
 */
function mainPages() {
  const catalog = catalogNames();
  const tools = toolNames();
  // Support this work is a main page only once giving is open (client/src/lib/giving.json).
  const typed = [...MAIN_PAGES, ...supportSearchPages()].map((p) => ({ ...p, title: catalog.get(p.href) ?? tools.get(p.href) ?? p.title }));
  const have = new Set(typed.map((p) => p.href.split("#")[0]));
  const rest = catalogEntries().filter((e) => !have.has(e.href) && !tools.has(e.href));
  return [...typed, ...rest, ...films().filter((f) => !have.has(f.href))];
}

/**
 * The Bible Explorer's moving pictures: every finished film in the catalogue
 * (client/public/explorer/films.json) that MAIN_PAGES does not already name,
 * under its own title and its own line, so a film is found the day it is
 * finished, with no second list to keep.
 */
function films() {
  const { films: list, groups } = readJson("explorer/films.json");
  const groupName = new Map(groups.map((g) => [g.id, str(g.name)]));
  return list
    .filter((f) => f.status === "finished" && fs.existsSync(path.join(PUB, `explorer/films/${f.slug}.json`)))
    .map((f) => {
      const film = readJson(`explorer/films/${f.slug}.json`);
      return {
        title: str(f.title),
        href: `/study/explorer/watch/${f.slug}`,
        blurb: clip(film.line?.older ?? film.line?.younger),
        keywords: `kids children teens moving picture animation video watch explorer ${groupName.get(f.group) ?? ""} ${(film.frames ?? []).map((fr) => str(fr.name)).join(" ")}`.toLowerCase(),
      };
    });
}

/**
 * The film library's own films (client/src/data, written by
 * scripts/build-narrated-films.mjs and scripts/build-shorts.mjs): every
 * narrated film that sits on a page of its own kind (a book, a doctrine, a
 * history lesson; the Explorer's films are found through films() above), and
 * every film remade from James's essays and sermons, at its watch page. A
 * film's line is its own first spoken words; a remade film's is what its
 * script says it was made from. The one-minute answers are not repeated
 * here: each is found through its question's own page.
 */
function filmLibrary() {
  const data = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "client/src/data", f), "utf8"));
  const library = data("narrated-film-library.json");
  const words = new Map(data("narrated-films.json").films.map((f) => [f.slug, f.lines]));
  const seriesName = new Map(library.series.map((x) => [x.id, str(x.name)]));
  const minutes = (sec) => `${Math.max(1, Math.round(sec / 60))} minute${Math.round(sec / 60) > 1 ? "s" : ""}`;
  const narrated = library.films
    .filter((f) => !f.page.startsWith("/study/explorer/watch/"))
    .map((f) => ({
      title: str(f.title),
      blurb: clip((words.get(f.slug) ?? []).filter((l) => !l.shown).map((l) => str(l.text)).join(" ")),
      facet: seriesName.get(f.series) ?? "",
      keywords: `film video watch narrated ${minutes(f.seconds)}`,
      href: `${f.page}#film`,
    }));
  const from = (r) => (r.source.kind === "book" ? `From the book ${r.page?.title ?? r.source.name}` : r.source.kind === "post" ? `From a Facebook post of ${r.source.name}` : `From the ${r.source.kind} “${r.source.name}”`);
  const remade = data("remakes.json").remakes.map((r) => ({
    title: str(r.title),
    blurb: `${from(r)}. A film of about ${minutes(r.seconds)}, with every word written under it.`,
    facet: "From James's essays and sermons",
    keywords: `film video watch james bell ${r.source.kind} ${str(r.source.name)}`.toLowerCase(),
    href: `/study/films/watch/${r.slug}`,
  }));
  return [...narrated, ...remade];
}

/** The Study Bible beyond its chapters: each book's introduction, the reading guides, the acts of the story. */
function studyBible() {
  const books = readJson("bible/books.json").flatMap((b) => {
    const file = `bible/notes/${b.slug}/intro.json`;
    if (!fs.existsSync(path.join(PUB, file))) return [];
    return [{
      title: `Introduction to ${str(b.name)}`,
      blurb: clip(readJson(file).tagline),
      facet: "Book introductions",
      keywords: `who wrote ${str(b.name)} author date when written outline background`,
      href: `/study/bible/${b.slug}`,
    }];
  });
  const guides = readJson("bible/guides/index.json").groups.flatMap((g) =>
    (g.guides ?? []).map((x) => ({ title: str(x.title), blurb: clip(x.summary), facet: "Guides to reading the Bible", href: `/study/bible/guides/${x.id}` }))
  );
  const line = readJson("theology/biblical-theology-storyline.json").acts;
  const acts = readJson("bible/story.json").acts.flatMap((a) => {
    const l = line.find((x) => x.id === a.id);
    return l ? [{ title: `${str(l.act)}: ${str(l.title)}`, blurb: clip(l.summary), facet: "The story of the Bible", keywords: str(l.range), href: `/study/bible/story/${a.id}` }] : [];
  });
  return [...books, ...guides, ...acts];
}

/** Each program of the Academy (client/public/academy/programs.json). */
function academy() {
  const file = "academy/programs.json";
  if (!fs.existsSync(path.join(PUB, file))) return [];
  return readJson(file).programs.map((p) => ({
    title: str(p.title),
    blurb: clip(`${p.reader} ${p.outcome}`),
    facet: "Academy",
    keywords: "academy program course curriculum certificate",
    href: `/academy/${p.slug}`,
  }));
}

/** Each track and each of its sessions, its leader's guide when it has one, and the whole track to print, from the tracks index (scripts/build-tracks-index.mjs). */
function tracks() {
  const file = "tracks/index.json";
  if (!fs.existsSync(path.join(PUB, file))) return [];
  return readJson(file).tracks.flatMap((t) => [
    { title: str(t.title), blurb: clip(t.subtitle), facet: "Tracks", keywords: `${str(t.for)} track discipleship steps sessions`, href: `/tracks/${t.slug}`, ...(t.slug === "skeptical" ? { lead: 3 } : {}) },
    ...t.sessions.map((x) => ({
      title: `${str(x.title)} (session ${x.n})`,
      blurb: clip(`${str(t.title)}, session ${x.n} of ${t.sessions.length}. About ${x.minutes} minutes. Opens: ${str(x.opens)}.`),
      facet: "Tracks",
      keywords: "track session",
      href: `/tracks/${t.slug}/${x.n}`,
    })),
    ...(t.leader
      ? [
          {
            title: `Leader's guide: ${str(t.title)}`,
            blurb: clip(`How to run a small group through ${str(t.title)}: the group, the room, the order of a meeting, hard questions, and each session's group guide in order.`),
            facet: "Tracks",
            keywords: "leader leaders guide small group discussion facilitator study group track",
            href: `/tracks/${t.slug}/leader`,
          },
        ]
      : []),
    {
      title: `${str(t.title)}: the whole track, to print`,
      blurb: clip(`All ${t.sessions.length} sessions on one page, a session to a sheet, to print or to keep.`),
      facet: "Tracks",
      keywords: "print printable booklet pdf track sessions",
      href: `/tracks/${t.slug}/print`,
    },
  ]);
}

function doctrines() {
  return readJson("bible/doctrines.json").doctrines.map((d) => ({
    title: str(d.name),
    blurb: clip(d.summary),
    href: `/study/bible/doctrines/${d.id}`,
  }));
}

function debatedDoctrines() {
  return readJson("theology/index.json").docs.map((d) => ({
    title: str(d.title),
    blurb: clip(d.subtitle),
    keywords: str(d.slug).replace(/-/g, " "),
    href: `/theology/doctrine/${d.slug}`,
  }));
}

/** The anchor of one entry on the church history page; the same rule as entryId in client/src/lib/historyCourse.ts. */
const entryId = (kind, name) => `${kind}-${name.toLowerCase().replace(/,.*$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`;

/** The people, councils and false teachings on the church history page, each opening its own entry. */
function history() {
  const people = readJson("theology/church-history-figures.json").figures.map((f) => ({
    title: str(f.name),
    blurb: clip(`${str(f.role)}, ${str(f.dates)}. ${str(f.summary)}`),
    facet: "People",
    keywords: str(f.era),
    href: `/theology/history#${entryId("person", str(f.name))}`,
  }));
  const councils = readJson("theology/church-history-councils.json").councils.map((c) => ({
    title: str(c.name),
    blurb: clip(`${str(c.year)}, ${str(c.place)}. ${str(c.calledOver)}`),
    facet: "Councils",
    href: `/theology/history#${entryId("council", str(c.name))}`,
  }));
  const heresies = readJson("theology/church-history-heresies.json").heresies.map((h) => ({
    title: str(h.name),
    // The entry's own first line states the heresy's claim in its own voice;
    // alone under a search result it would read as the site's teaching.
    blurb: `A teaching the church answered and rejected, ${str(h.era)}.`,
    facet: "False teachings",
    keywords: "heresy heresies",
    href: `/theology/history#${entryId("heresy", str(h.name))}`,
  }));
  return [...people, ...councils, ...heresies];
}

/** The daily sets (Thanksgiving, Advent, Holy Week): each day opens on its own. */
const SEASONS = [
  { key: "thanksgiving", param: "thanksgiving", name: "Thanksgiving", words: "thanksgiving gratitude" },
  { key: "advent", param: "advent", name: "Advent", words: "advent christmas" },
  { key: "holyWeek", param: "holy-week", name: "Holy Week", words: "holy week easter palm sunday good friday" },
];

function seasonal() {
  const sets = readJson("family-seasonal.json");
  return SEASONS.flatMap((s) =>
    (sets[s.key] ?? []).map((d) => ({
      title: str(d.title),
      blurb: clip(d.reflection),
      facet: s.name,
      keywords: `${str(d.passage)} ${s.words} family devotion`,
      href: `/family/devotions?tab=${s.param}&day=${d.day}`,
    }))
  );
}

function devotions() {
  // Every strand the family index reads, and only while it is live: a held-back
  // strand (U11) has no page, so it has no result either.
  const weekly = STRANDS.flatMap((s) => s.files)
    .filter((f) => fs.existsSync(path.join(PUB, f)))
    .flatMap((f) => {
      const { live, devotions: list } = devotionsIn(readJson(f));
      return live ? list : [];
    });
  return weekly.map((d) => ({
    title: str(d.title),
    blurb: clip(d.bigIdea),
    facet: str(d.theme),
    keywords: str(d.passage),
    href: devotionHref(d.id),
  }));
}

function catechism() {
  return readJson("family-catechism.json").map((q) => ({
    title: str(q.question),
    blurb: clip(q.answer || q.kidsAnswer),
    facet: str(q.part),
    keywords: str(q.scripture),
    href: "/family/catechism",
  }));
}

function nation() {
  return fs
    .readdirSync(path.join(PUB, "nation"))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => readJson(`nation/${f}`))
    // The scorecard and the policy page are tools, and the tools are searched from the /tools registry.
    .filter((n) => str(n.slug) && str(n.title))
    .map((n) => ({ title: str(n.title), blurb: clip(n.subtitle), href: `/nation/${n.slug}` }));
}

/** Words a reader might search for, by the guides' group a world portrait belongs to. */
const WORLD_KEYWORDS = {
  "Second Temple Judaism": "world of jesus first century",
  "Ancient Near East": "old testament ancient near east israel judah assyria babylon exile",
  "The Greco-Roman World": "roman empire rome paul acts letters caesar emperor citizenship slavery corinth ephesus philippi",
  "Honor, Shame, and Culture": "honor shame honour disgrace culture patronage gift grace gratitude kinship brothers family hospitality envy evil eye limited good women cross",
};

/** The world portraits (/resources/context/world/:id), from the index build-context-index.mjs writes. */
function worlds() {
  return (readJson("context/worlds-index.json").worlds ?? []).map((w) => ({
    title: str(w.title),
    blurb: clip(w.blurb),
    href: `/resources/context/world/${w.id}`,
    keywords: `what was it like daily life background culture ${WORLD_KEYWORDS[w.group] ?? ""}`.trim(),
  }));
}

/** The index, sources in the order a tie between them should fall. */
export function buildSearchIndex() {
  const drop = (e) => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== ""));
  // One result per question per page: the catechism asks five of its questions
  // twice (once in their part, again in the last), and both open the same page.
  const once = (e, i, all) => all.findIndex((x) => x.title === e.title && x.href === e.href) === i;
  const source = (label, indexHref, entries) => ({ label, indexHref, entries: entries.filter((e) => e.title).filter(once).map(drop) });
  return {
    sources: [
      source("Main Pages", "/", [...mainPages(), ...worlds()]),
      source("Honest Answers", "/answers", answers()),
      source("Christ and the Nation", "/nation", nation()),
      source("The Study Bible", "/study/bible", studyBible()),
      ...(academy().length ? [source("Academy", "/academy", academy())] : []),
      ...(tracks().length ? [source("Tracks", "/tracks", tracks())] : []),
      source("Doctrine", "/study/bible/doctrines", doctrines()),
      source("Compare the Views", "/theology/compare", debatedDoctrines()),
      source("Church History", "/theology/history", history()),
      // The library's live areas and pieces (a pending one is never indexed). After
      // the nation essays and church history, so that on a tie a search for a
      // council or for the Christian-nation question still opens the page it did.
      ...(questions().length ? [source("The case for the faith", "/questions", questions())] : []),
      // The short answers come after the fuller pages on the same questions, so on a tie those lead.
      source("Short answers", "/theology/questions", shortAnswers()),
      // After the pages the films sit on, so on a tie a book or a doctrine still opens as itself.
      source("Films", "/study/films", filmLibrary()),
      source("Family Devotions", "/family/devotions", [...devotions(), ...seasonal()]),
      source("Family Catechism", "/family/catechism", catechism()),
      source("What the Bible Says", "/wisdom", [...wisdom(), ...wisdomDeep()]),
    ],
  };
}

export function renderSearchIndex(index = buildSearchIndex()) {
  return `${JSON.stringify(index)}\n`;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const out = path.join(ROOT, OUT);
  const index = buildSearchIndex();
  const text = renderSearchIndex(index);
  const count = index.sources.reduce((n, s) => n + s.entries.length, 0);
  if (process.argv.includes("--check")) {
    const current = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
    if (current !== text) {
      console.error(`[search-index] ${OUT} is stale. Run: pnpm run search:index`);
      process.exit(1);
    }
    console.log(`[search-index] up to date (${count} entries)`);
  } else {
    fs.writeFileSync(out, text);
    console.log(`[search-index] wrote ${count} entries (${(text.length / 1024).toFixed(1)} KB) to ${OUT}`);
  }
}
