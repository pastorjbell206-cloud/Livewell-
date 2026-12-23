/**
 * /preview/looks: three looks for James to choose between (2026-12-23, "run the
 * redesign prompt and show me the three looks"). One page, two switches:
 * ?look=lit|illustrated|editorial and ?screen=home|store, with a working menu.
 *
 * Same words, same drawings, same menu, same store data; only the design
 * changes. Every room, book, film and price is read from the site's own data.
 * Nothing can be bought here. Held: noindex, linked from nowhere. Deleting this
 * folder and its route removes it entirely.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, ChevronDown, Menu, Play, Search, X } from "lucide-react";
import { SEOMeta } from "@/components/SEOMeta";
import Plate, { type PlateName } from "@/components/art/Plate";
import RoadPlate from "@/components/art/RoadPlate";
import { MENU_DOORS, type MenuId } from "@/components/nav/menu";
import { ROOM_PICTURE } from "@/components/nav/navPictures";
import { homeSteps } from "@/pages/home/HomeSteps";
import { ROAD_CHIPS } from "@/pages/home/roadChips";
import { HOME_LINE } from "@/lib/positioning";
import { BOOK_SHELF } from "@/lib/bookShelf";
import { STOREFRONT_BUNDLES, STOREFRONT_ITEMS, STOREFRONT_TOPICS, usd } from "@/lib/storefrontCatalog";
import filmLibrary from "@/data/narrated-film-library.json";
import "./looks.css";

type Look = "lit" | "illustrated" | "editorial";
type Screen = "home" | "store";
type Tone = "gold" | "clay" | "olive" | "blue";
const LOOKS: { id: Look; name: string }[] = [
  { id: "lit", name: "1. Lit" },
  { id: "illustrated", name: "2. Illustrated" },
  { id: "editorial", name: "3. Editorial" },
];
const TONES: Tone[] = ["clay", "blue", "olive", "gold"];

/** A drawing on its own ground. The ground's colour is the look's to set. */
function Art({ name, tone = "clay", className = "" }: { name: PlateName | "road"; tone?: Tone; className?: string }) {
  return (
    <span className={`lk-art lk-art--${tone} ${className}`} aria-hidden="true">
      {name === "road" ? <RoadPlate decorative /> : <Plate name={name} decorative />}
    </span>
  );
}

/* ---------- The menu ---------- */

/** What each door puts first: one large card with one gold action. */
const FEATURE: Record<MenuId, { title: string; line: string; go: string; href: string; art: PlateName }> = {
  explore: { title: "Start where you are", line: "Pick the one that sounds like you.", go: "Find where to begin", href: "/start", art: "tree" },
  academy: { title: "Five levels, one road", line: "From first opening the Bible to explaining it to others.", go: "Start session 1", href: "/academy", art: "lectern" },
  bibletools: { title: "The Study Bible", line: "Every book and chapter, with notes beside the text.", go: "Open the Study Bible", href: "/study/bible", art: "book" },
  families: { title: "Tonight at the table", line: "Read, talk, do and pray together tonight.", go: "Open tonight's devotion", href: "/family/tonight", art: "table" },
  churches: { title: "Lead a group", line: "Study guides with a leader's plan for every session.", go: "Browse the guides", href: "/studyguides", art: "table" },
  publishing: { title: "Books by James Bell", line: "How Christians read the Bible, and how to live it.", go: "See the books", href: "/books", art: "books" },
};
/** One picture for each room, none twice in a menu, and none the featured card already uses. */
const PICTURE: Record<string, PlateName> = {
  "explore.bible": "book",
  "bible.search": "sundial",
  "bible.word": "quill",
  "bible.cross-references": "compass",
  "bible.atlas": "arch",
  "bible.plans": "tree",
  "families.academy": "lectern",
  "churches.pastors": "lantern",
  "tools.groups": "lens",
  "bible.tracks": "lectern",
  "tools.plans": "sundial",
  "tools.booklets": "letter",
  "tools.downloads": "books",
  "about.speaking": "basilica",
  "publishing.essays": "quill",
  "publishing.about": "house",
  "about.connect": "compass",
  "about.subscribe": "letter",
  "about.contact": "lantern",
  "about.support": "tree",
};
const SPARE: PlateName[] = ["book", "basilica", "lantern", "house", "jar", "compass", "quill", "letter", "jars", "arch", "lens", "sundial", "lectern", "tomb", "tree", "books", "table"];

function roomsWithPictures(doorId: MenuId) {
  const door = MENU_DOORS.find((d) => (d.id as string) === doorId)!;
  const feature = FEATURE[doorId];
  const used = new Set<PlateName>([feature.art]);
  return door.rooms
    .filter((r) => r.href !== feature.href)
    .map((r, i) => {
      const wanted = PICTURE[r.id] ?? ROOM_PICTURE[r.id];
      const art = wanted && !used.has(wanted) ? wanted : (SPARE.find((p) => !used.has(p)) ?? "book");
      used.add(art);
      return { id: r.id, name: r.name, line: r.line ?? "", href: r.href, art, tone: TONES[i % 4] };
    });
}

function Header() {
  const [open, setOpen] = useState<MenuId | null>(null);
  const [sheet, setSheet] = useState(false);
  const [row, setRow] = useState<MenuId | null>(null);
  const bar = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const later = (id: MenuId | null, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(id), ms);
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const button = open && bar.current?.querySelector<HTMLButtonElement>(`[data-door="${open}"]`);
      setOpen(null);
      setSheet(false);
      if (button) button.focus();
    };
    const away = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
      window.clearTimeout(timer.current);
    };
  }, [open]);
  return (
    <header className="lk-bar" ref={bar}>
      <div className="lk-bar__in">
        <Link href="/" className="lk-logo">LiveWell</Link>
        <nav className="lk-doors" aria-label="Main menu" onPointerLeave={(e) => e.pointerType === "mouse" && later(null, 260)}>
          {MENU_DOORS.map((d) => {
            const id = d.id as unknown as MenuId;
            return (
              <button
                key={id}
                type="button"
                data-door={id}
                className="lk-door"
                aria-expanded={open === id}
                aria-controls="lk-panel"
                onClick={() => { window.clearTimeout(timer.current); setOpen(open === id ? null : id); }}
                onPointerEnter={(e) => e.pointerType === "mouse" && later(id, open ? 90 : 160)}
              >
                {d.name} <ChevronDown size={14} aria-hidden="true" />
              </button>
            );
          })}
          <Link href="/help" className="lk-door lk-door--help">Find Help</Link>
        </nav>
        <Link href="/search" className="lk-icon" aria-label="Search"><Search size={20} aria-hidden="true" /></Link>
        <Link href="/subscribe" className="lk-btn lk-btn--sub">Subscribe</Link>
        <button type="button" className="lk-icon lk-burger" aria-label={sheet ? "Close the menu" : "Open the menu"} aria-expanded={sheet} onClick={() => setSheet(!sheet)}>
          {sheet ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>
      <div
        id="lk-panel"
        className="lk-panel"
        hidden={!open}
        onPointerEnter={() => window.clearTimeout(timer.current)}
        onPointerLeave={(e) => e.pointerType === "mouse" && later(null, 260)}
      >
        {open && (
          <div className="lk-panel__in" key={open}>
            <Link href={FEATURE[open].href} className="lk-feature">
              <Art name={FEATURE[open].art} tone="gold" />
              <span className="lk-feature__words">
                <span className="lk-feature__t">{FEATURE[open].title}</span>
                <span className="lk-feature__l">{FEATURE[open].line}</span>
                <span className="lk-btn lk-btn--gold">{FEATURE[open].go}</span>
              </span>
            </Link>
            <div className="lk-rooms">
              <ul>
                {roomsWithPictures(open).map((r) => (
                  <li key={r.id}>
                    <Link href={r.href} className="lk-room">
                      <Art name={r.art} tone={r.tone} />
                      <span><b>{r.name}</b><span>{r.line}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={MENU_DOORS.find((d) => (d.id as string) === open)!.page.href} className="lk-more">
                See everything in {MENU_DOORS.find((d) => (d.id as string) === open)!.name} <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
      {sheet && (
        <div className="lk-sheet">
          <ul className="lk-sheet__doors">
            {MENU_DOORS.map((d, i) => {
              const id = d.id as unknown as MenuId;
              return (
                <li key={id}>
                  <button type="button" aria-expanded={row === id} onClick={() => setRow(row === id ? null : id)}>
                    <Art name={FEATURE[id].art === "table" && id === "churches" ? "basilica" : FEATURE[id].art} tone={TONES[i % 4]} />
                    <span>{d.name}</span>
                    <ChevronDown size={20} aria-hidden="true" />
                  </button>
                  {row === id && (
                    <ul className="lk-sheet__rooms">
                      <li><Link href={FEATURE[id].href}><b>{FEATURE[id].go}</b></Link></li>
                      {roomsWithPictures(id).map((r) => <li key={r.id}><Link href={r.href}>{r.name}</Link></li>)}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="lk-sheet__quick">
            <Link href="/start" className="lk-btn lk-btn--gold">New here? Start here</Link>
            <Link href="/help">Find Help</Link>
            <Link href="/my-library">My Library</Link>
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------- Home ---------- */

function Find({ id }: { id: string }) {
  const [, go] = useLocation();
  const [q, setQ] = useState("");
  return (
    <form className="lk-find" role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`); }}>
      <label htmlFor={id} className="sr-only">Search LiveWell</label>
      <input id={id} value={q} onChange={(e) => setQ(e.target.value)} placeholder="John 3:16, or your question" />
      <button type="submit" aria-label="Search"><Search size={20} aria-hidden="true" /></button>
    </form>
  );
}
const Welcome = () => (
  <Link href="/" className="lk-play"><span><Play size={20} aria-hidden="true" /></span> Watch the welcome <small>2 minutes</small></Link>
);
const Headline = () => (
  <h1><span>Know what you <em>believe.</em></span> <span>Understand why.</span> <span>Learn to live it well.</span></h1>
);

function Hero({ look }: { look: Look }) {
  const actions = (
    <div className="lk-hero__go">
      <Link href="/start" className={look === "editorial" ? "lk-btn lk-btn--ink" : "lk-btn lk-btn--gold"}>Find where to begin</Link>
      <Welcome />
    </div>
  );
  if (look === "editorial")
    return (
      <section className="lk-hero">
        <div className="lk-hero__words lk-wrap">
          <Headline />
          <div className="lk-hero__row">{actions}<Find id="lk-q" /></div>
        </div>
        <Art name="road" className="lk-hero__art" />
      </section>
    );
  return (
    <section className="lk-hero">
      <Art name="road" className="lk-hero__art" />
      <div className="lk-wrap">
        <div className="lk-hero__words">
          <Headline />
          <p>{look === "lit" ? HOME_LINE : "Where do you start?"}</p>
          {actions}
          <Find id="lk-q" />
        </div>
      </div>
    </section>
  );
}

const STEP_ART: { art: PlateName; tone: Tone }[] = [{ art: "book", tone: "blue" }, { art: "basilica", tone: "olive" }, { art: "house", tone: "clay" }];
const film = (slug: string) => filmLibrary.films.find((f) => f.slug === slug)!;
const FILMS: { slug: string; art: PlateName | "road"; tone: Tone }[] = [
  { slug: "bible-two-minutes", art: "road", tone: "gold" },
  { slug: "one-story", art: "books", tone: "blue" },
  { slug: "trust-the-bible", art: "jars", tone: "clay" },
  { slug: "how-long", art: "lantern", tone: "olive" },
];
const minutes = (s: number) => `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} sec` : ""}`;

function Block({ k, title, children, link }: { k: string; title: string; children: ReactNode; link?: { href: string; label: string } }) {
  return (
    <section className={`lk-sec lk-sec--${k}`} aria-labelledby={`lk-${k}`}>
      <div className="lk-wrap">
        <div className="lk-sec__head">
          <h2 id={`lk-${k}`}>{title}</h2>
          {link && <Link href={link.href} className="lk-more">{link.label} <ArrowRight size={17} aria-hidden="true" /></Link>}
        </div>
        {children}
      </div>
    </section>
  );
}

function HomeScreen({ look }: { look: Look }) {
  return (
    <>
      <Hero look={look} />
      <section className="lk-sec lk-sec--steps" aria-label="Three steps">
        <ol className="lk-steps lk-wrap">
          {homeSteps().map((s, i) => (
            <li key={s.href}>
              <Link href={s.href} className="lk-step">
                <Art name={STEP_ART[i].art} tone={STEP_ART[i].tone} />
                <span className="lk-step__words"><small>{s.step}</small><b>{s.name}</b><span>{s.line}</span></span>
              </Link>
            </li>
          ))}
        </ol>
        <nav className="lk-chips lk-wrap" aria-label="Start where you are">
          <b>Start where you are</b>
          {ROAD_CHIPS.map((r) => <Link key={r.id} href={r.href}>{r.chip}</Link>)}
        </nav>
      </section>
      <Block k="books" title="Books by James Bell" link={{ href: "/books", label: "All books" }}>
        <ul className="lk-books">
          {BOOK_SHELF.map((b, i) => (
            <li key={b.slug}>
              <Link href={b.href}>
                <span className={`lk-plinth lk-art--${TONES[i]}`}><img src={b.cover} alt="" width={800} height={1280} loading="lazy" /></span>
                <b>{b.title}</b><span>{b.sub}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Block>
      <Block k="films" title="Press play on the whole story." link={{ href: "/study/films", label: `All ${filmLibrary.films.length} films` }}>
        <ul className="lk-films">
          {FILMS.map((f) => (
            <li key={f.slug}>
              <Link href={film(f.slug).page}>
                <span className="lk-still"><Art name={f.art} tone={f.tone} /><i><Play size={22} aria-hidden="true" /></i></span>
                <span className="lk-films__w"><b>{film(f.slug).title}</b><span>{minutes(film(f.slug).seconds)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </Block>
      <section className="lk-sec lk-sec--academy" aria-labelledby="lk-academy">
        <div className="lk-wrap lk-two">
          <Art name="lectern" tone="gold" />
          <div>
            <h2 id="lk-academy">Five levels, one road.</h2>
            <p>From first opening the Bible to explaining it to others. About ten minutes at a time.</p>
            <ol className="lk-levels">{["Start", "Read the whole Bible", "Know the books", "Know what we believe", "Live it, explain it"].map((l, i) => <li key={l}><b>{i + 1}</b>{l}</li>)}</ol>
            <Link href="/academy" className="lk-btn lk-btn--gold">Start session 1</Link>
          </div>
        </div>
      </section>
      <section className="lk-sec lk-sec--ask" aria-labelledby="lk-ask">
        <div className="lk-wrap lk-two">
          <div>
            <h2 id="lk-ask">Ask it straight.</h2>
            <ul className="lk-asks">
              <li><Link href="/answers">Did the resurrection actually happen? <ArrowRight size={20} aria-hidden="true" /></Link></li>
              <li><Link href="/answers">Why would anyone trust the Bible? <ArrowRight size={20} aria-hidden="true" /></Link></li>
              <li><Link href="/answers">If God is good, why is there so much suffering? <ArrowRight size={20} aria-hidden="true" /></Link></li>
            </ul>
          </div>
          <Art name="tomb" tone="blue" />
        </div>
      </section>
      <section className="lk-sec lk-sec--mail" aria-labelledby="lk-mail">
        <div className="lk-wrap lk-mail">
          <h2 id="lk-mail">New essays, sent to you.</h2>
          <Link href="/subscribe" className="lk-btn lk-btn--ink">Subscribe by email</Link>
        </div>
      </section>
    </>
  );
}

/* ---------- The store ---------- */

/** "Anxiety: A Bible Study on Worry" reads as a name and a line under it. */
const split = (t: string) => {
  const at = t.indexOf(": ");
  return at > 0 ? [t.slice(0, at), t.slice(at + 2)] : [t.replace(/ \(.*\)$/, ""), ""];
};
const goodsOf = (id: string, title: string, line: string, scope: string, one: number, church: number, cover: string, topic: string) => ({ id, name: split(title)[0], sub: split(title)[1] || line, line, scope, one, church, cover, topic });
type Goods = ReturnType<typeof goodsOf>;
const LIBRARY = STOREFRONT_BUNDLES.slice(0, 1).map((b) => goodsOf(b.slug, b.title, b.line, "68 guides and Before You Marry", b.recommendedPriceUsd, b.churchLicensePriceUsd, b.cover, "Bundle"));
const ITEMS = STOREFRONT_ITEMS.map((i) => goodsOf(i.id, i.title, i.summary, i.scope, i.recommendedPriceUsd, i.churchLicensePriceUsd, i.cover, i.topic));
const PICKS = [...LIBRARY, ...["Anxiety", "Advent"].map((n) => ITEMS.find((i) => i.name.startsWith(n))).filter((x): x is Goods => !!x)];

function StoreScreen() {
  const [topic, setTopic] = useState("all");
  const [q, setQ] = useState("");
  const [n, setN] = useState(12);
  const [open, setOpen] = useState<Goods | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const shown = useMemo(() => {
    const word = q.trim().toLowerCase();
    return ITEMS.filter((i) => (topic === "all" || i.topic === topic) && (!word || `${i.name} ${i.sub} ${i.line} ${i.topic}`.toLowerCase().includes(word)));
  }, [topic, q]);
  useEffect(() => {
    if (open && box.current && !box.current.open) box.current.showModal?.();
  }, [open]);
  const Card = ({ g, i, big }: { g: Goods; i: number; big?: boolean }) => (
    <button type="button" className={`lk-good${big ? " lk-good--big" : ""}`} onClick={() => setOpen(g)}>
      <span className={`lk-plinth lk-art--${TONES[i % 4]}`}><img src={g.cover} alt="" width={600} height={800} loading={big ? "eager" : "lazy"} /></span>
      <span className="lk-good__w"><b>{g.name}</b><span>{g.sub}</span><strong>{usd(g.one)}</strong></span>
    </button>
  );
  return (
    <>
      <section className="lk-shop">
        <div className="lk-wrap lk-shop__in">
          <div>
            <h1>Study guides for the table and the church.</h1>
            <p>Print one, gather a few people, and lead it.</p>
            <a href="#lk-all" className="lk-btn lk-btn--gold">Browse {ITEMS.length} guides</a>
          </div>
          <Art name="table" tone="gold" />
        </div>
      </section>
      <section className="lk-sec lk-sec--picks" aria-labelledby="lk-picks">
        <div className="lk-wrap"><div className="lk-sec__head"><h2 id="lk-picks">Good places to start</h2></div>
          <div className="lk-picks">{PICKS.map((g, i) => <Card key={g.id} g={g} i={i} big />)}</div></div>
      </section>
      <section className="lk-sec lk-sec--all" id="lk-all" aria-labelledby="lk-allh">
        <div className="lk-wrap">
          <div className="lk-sec__head"><h2 id="lk-allh">Every guide</h2><span className="lk-count" role="status">{shown.length} to choose from</span></div>
          <div className="lk-tools">
            <label><span className="sr-only">Search the guides</span><input value={q} onChange={(e) => { setQ(e.target.value); setN(12); }} placeholder="Search: grief, elders, marriage" /></label>
            <label><span className="sr-only">Topic</span>
              <select value={topic} onChange={(e) => { setTopic(e.target.value); setN(12); }}>
                <option value="all">Every topic</option>
                {STOREFRONT_TOPICS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          </div>
          <div className="lk-goods">{shown.slice(0, n).map((g, i) => <Card key={g.id} g={g} i={i} />)}</div>
          {shown.length === 0 && <p className="lk-none">Nothing matches that yet. Try one word, or choose every topic.</p>}
          {n < shown.length && <button type="button" className="lk-btn lk-btn--ink lk-showmore" onClick={() => setN(n + 12)}>Show 12 more</button>}
        </div>
      </section>
      <dialog ref={box} className="lk-item" aria-labelledby="lk-item-t" onClose={() => setOpen(null)}>
        {open && (
          <div className="lk-item__in">
            <span className="lk-plinth lk-art--clay"><img src={open.cover} alt="" width={600} height={800} /></span>
            <div>
              <h2 id="lk-item-t">{open.name}</h2>
              <p className="lk-item__sub">{open.sub}</p>
              {open.line !== open.sub && <p>{open.line}</p>}
              <p><b>{open.scope}</b></p>
              <div className="lk-item__buy">
                <button type="button" className="lk-btn lk-btn--gold" disabled>Buy the PDF, {usd(open.one)}</button>
                <button type="button" className="lk-btn lk-btn--line" disabled>Buy for your church, {usd(open.church)}</button>
              </div>
              <p className="lk-item__note">Preview only. Nothing can be bought here.</p>
            </div>
            <button type="button" className="lk-icon lk-item__x" aria-label="Close" onClick={() => box.current?.close()}><X size={22} aria-hidden="true" /></button>
          </div>
        )}
      </dialog>
    </>
  );
}

export default function Looks() {
  const params = new URLSearchParams(useSearch());
  const look: Look = LOOKS.find((l) => l.id === params.get("look"))?.id ?? "lit";
  const screen: Screen = params.get("screen") === "store" ? "store" : "home";
  const at = (l: Look, s: Screen) => `/preview/looks?look=${l}&screen=${s}`;
  return (
    <div className={`lk lk--${look} lk--${screen}`}>
      <SEOMeta title="Three looks for LiveWell (preview)" description="A private preview of three designs for LiveWell. Nothing here is live." noindex />
      <nav className="lk-review" aria-label="Preview controls">
        <span className="lk-review__set">{LOOKS.map((l) => <Link key={l.id} href={at(l.id, screen)} aria-current={l.id === look ? "page" : undefined}>{l.name}</Link>)}</span>
        <span className="lk-review__set"><Link href={at(look, "home")} aria-current={screen === "home" ? "page" : undefined}>Home</Link><Link href={at(look, "store")} aria-current={screen === "store" ? "page" : undefined}>Store</Link></span>
      </nav>
      <Header key={look} />
      <main id="main-content" key={`${look}-${screen}`}>{screen === "store" ? <StoreScreen /> : <HomeScreen look={look} />}</main>
      <footer className="lk-foot"><div className="lk-wrap"><b>LiveWell</b><span>Know what you believe. Understand why. Learn to live it well.</span><Link href="/help">Find Help</Link></div></footer>
    </div>
  );
}
