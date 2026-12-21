/**
 * The header: LiveWell, five items (Explore, Bible, Essays, Books & Guides,
 * About), search, and Subscribe. Explore opens three columns. Books & Guides
 * and About open short menus. Search is one overlay, also opened with
 * Cmd/Ctrl+K, over essays, Bible chapters, study guides, books and answers.
 * On a phone the menu is a full-height drawer with search at the top.
 *
 * Keyboard: Tab through the bar. Left and Right move between the five items.
 * Down opens a menu at its first link. Up and Down move inside it. Escape
 * closes it and returns to the item. The map is static, so the bar paints
 * before any request.
 */
import { Link, useLocation } from "wouter";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import AppBack from "./AppBack";
import { followHash } from "@/lib/followHash";
import type { PassageMatch, SearchEntry } from "@/lib/siteSearch";
import {
  ABOUT_LINKS,
  BOOKS_LINKS,
  EXPLORE_COLUMNS,
  primaryCurrent,
  type NavLink,
  type PrimaryId,
} from "./nav/primary";
import "./site-nav.css";

const loadFind = () => import("@/lib/siteSearch");

type SearchPack = {
  entries: SearchEntry[];
  rank: (items: SearchEntry[], q: string) => SearchEntry[];
};

const WANTED = (href: string) =>
  href.startsWith("/writing/") ||
  href.startsWith("/study/bible") ||
  href.startsWith("/studyguides") ||
  href.startsWith("/books") ||
  href.startsWith("/answers");

async function loadPack(): Promise<SearchPack> {
  const [find, shelf, essays] = await Promise.all([
    import("@/lib/siteSearch"),
    import("@/lib/shelf"),
    import("@/lib/essayOverrides.generated"),
  ]);
  let indexed: SearchEntry[] = [];
  try {
    const res = await fetch("/search-index.json");
    if (res.ok) indexed = find.indexEntries(await res.json());
  } catch {
    indexed = [];
  }
  const written = find.essayEntries(essays.ESSAY_OVERRIDES, (slug: string) => shelf.isPublicEssay(slug));
  return { entries: [...written, ...indexed], rank: find.rankEntries };
}

function NavAnchor({ item, className, onNavigate }: { item: NavLink; className: string; onNavigate: () => void }) {
  return (
    <Link
      href={item.href}
      className={className}
      onClick={() => {
        onNavigate();
        followHash(item.href);
      }}
    >
      <span className="sn-mega-link__name">{item.name}</span>
      <span className="sn-mega-link__line">{item.line}</span>
    </Link>
  );
}

export default function MinimalNav() {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [readPassage, setReadPassage] = useState<((q: string) => PassageMatch | null) | null>(null);
  const [pack, setPack] = useState<SearchPack | null>(null);
  const [openMenu, setOpenMenu] = useState<PrimaryId | null>(null);
  const doorsRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const searchOpener = useRef<HTMLElement | null>(null);
  const hoverOpened = useRef<PrimaryId | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const current = primaryCurrent(location);

  const prepareSearch = () => {
    if (!readPassage) {
      loadFind()
        .then((find) => find.loadPassageParser().then((parser) => setReadPassage(() => (q: string) => find.passageFor(q, parser))))
        .catch(() => {});
    }
    if (!pack) loadPack().then(setPack).catch(() => {});
  };

  const closeAll = () => {
    setMobileOpen(false);
    setSearchOpen(false);
    setOpenMenu(null);
    hoverOpened.current = null;
  };

  const openSearch = (from?: HTMLElement | null) => {
    searchOpener.current = from ?? (document.activeElement as HTMLElement | null);
    prepareSearch();
    setOpenMenu(null);
    setMobileOpen(false);
    setSearchOpen(true);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      const fallback = "/search?q=" + encodeURIComponent(q);
      navigate(await loadFind().then((find) => find.findHref(q), () => fallback));
    }
    setSearchOpen(false);
  };

  const typedPassage = readPassage && searchQuery.trim() ? readPassage(searchQuery) : null;
  const hits = (() => {
    const q = searchQuery.trim();
    if (!pack || q.length < 2) return [];
    const ranked = pack.rank(pack.entries, q);
    const focused = ranked.filter((e) => WANTED(e.href));
    const list = focused.length ? focused : ranked;
    const seen = new Set<string>();
    return list.filter((e) => (seen.has(e.href) ? false : (seen.add(e.href), true))).slice(0, 8);
  })();

  useEffect(() => {
    if (!window.matchMedia) return;
    const desktop = window.matchMedia("(min-width: 1120px)");
    const reset = () => {
      hoverOpened.current = null;
      setMobileOpen(false);
      setOpenMenu(null);
    };
    desktop.addEventListener?.("change", reset);
    return () => desktop.removeEventListener?.("change", reset);
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (doorsRef.current && !doorsRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const [prevLocation, setPrevLocation] = useState(location);
  if (prevLocation !== location) {
    setPrevLocation(location);
    setMobileOpen(false);
    setSearchOpen(false);
    setOpenMenu(null);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchOpen) {
          setSearchOpen(false);
          searchOpener.current?.focus();
        } else {
          searchOpener.current = document.activeElement as HTMLElement | null;
          setOpenMenu(null);
          setMobileOpen(false);
          setSearchOpen(true);
        }
        return;
      }
      if (e.key !== "Escape") return;
      if (openMenu) document.getElementById(`sn-door-${openMenu}`)?.focus();
      if (mobileOpen) menuButtonRef.current?.focus();
      if (searchOpen) searchOpener.current?.focus();
      setMobileOpen(false);
      setSearchOpen(false);
      setOpenMenu(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openMenu, mobileOpen, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
    if (!readPassage) {
      loadFind()
        .then((find) => find.loadPassageParser().then((parser) => setReadPassage(() => (q: string) => find.passageFor(q, parser))))
        .catch(() => {});
    }
    if (!pack) loadPack().then(setPack).catch(() => {});
  }, [searchOpen, readPassage, pack]);

  const keepTabInSearch = (e: ReactKeyboardEvent) => {
    if (e.key !== "Tab") return;
    const stops = Array.from(searchPanelRef.current?.querySelectorAll<HTMLElement>("input,a[href],button") ?? []);
    if (!stops.length) return;
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onBarKey = (id: PrimaryId | null) => (e: ReactKeyboardEvent<HTMLElement>) => {
    const root = e.currentTarget.closest("[data-nav-root]");
    const list = Array.from(root?.querySelectorAll<HTMLElement>("[data-nav]") ?? []);
    const i = list.indexOf(e.currentTarget);
    if (i < 0) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = e.key === "ArrowRight" ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
      setOpenMenu(null);
      list[next]?.focus();
    } else if (e.key === "ArrowDown" && id) {
      e.preventDefault();
      setOpenMenu(id);
      requestAnimationFrame(() => document.getElementById(`sn-panel-${id}`)?.querySelector("a")?.focus());
    } else if (e.key === "Escape" && id) {
      setOpenMenu(null);
    }
  };

  const onPanelKey = (id: PrimaryId) => (e: ReactKeyboardEvent) => {
    const links = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>("a"));
    const i = links.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = e.key === "ArrowDown" ? Math.min(links.length - 1, i + 1) : Math.max(0, i - 1);
      links[next]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      links[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      links[links.length - 1]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpenMenu(null);
      document.getElementById(`sn-door-${id}`)?.focus();
    }
  };

  const toggleMenu = (id: PrimaryId) => {
    if (hoverOpened.current === id) {
      hoverOpened.current = null;
      setOpenMenu(id);
      return;
    }
    setOpenMenu(openMenu === id ? null : id);
  };

  const menuButton = (id: PrimaryId, name: string, end = false) => {
    const open = openMenu === id;
    return (
      <div
        className="sn-door"
        onMouseEnter={() => {
          if (!open) hoverOpened.current = id;
          setOpenMenu(id);
        }}
        onMouseLeave={() => {
          hoverOpened.current = null;
          setOpenMenu((cur) => (cur === id ? null : cur));
        }}
        onBlur={(e) => {
          if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenMenu(null);
        }}
      >
        <button
          type="button"
          id={`sn-door-${id}`}
          data-nav=""
          className={`sn-door-btn${current === id ? " is-current" : ""}`}
          aria-expanded={open}
          aria-controls={`sn-panel-${id}`}
          aria-current={current === id ? "true" : undefined}
          onKeyDown={onBarKey(id)}
          onClick={() => toggleMenu(id)}
        >
          {name}
          <ChevronDown className="sn-chev" size={14} strokeWidth={1.75} aria-hidden />
        </button>
        {open && (
          <div
            id={`sn-panel-${id}`}
            className={`sn-panel ${id === "explore" ? "sn-panel--mega" : end ? "sn-panel--end" : "sn-panel--start"}`}
            role="region"
            aria-label={name}
            onKeyDown={onPanelKey(id)}
          >
            {id === "explore" ? (
              <div className="sn-mega">
                {EXPLORE_COLUMNS.map((col) => (
                  <div key={col.title} className="sn-col">
                    <p className="sn-col__title">{col.title}</p>
                    <ul className="sn-mega-list">
                      {col.links.map((item) => (
                        <li key={item.href}>
                          <NavAnchor item={item} className="sn-mega-link" onNavigate={closeAll} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="sn-mega-list">
                {(id === "books" ? BOOKS_LINKS : ABOUT_LINKS).map((item) => (
                  <li key={item.href}>
                    <NavAnchor item={item} className="sn-mega-link" onNavigate={closeAll} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <header className="site-nav" style={{ position: "sticky", top: 0, zIndex: 200 }}>
      <div
        role="navigation"
        aria-label="Main"
        style={{
          position: "relative",
          background: "var(--nav-bg)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border)",
          width: "100%",
          maxWidth: "none",
          margin: 0,
        }}
      >
        <div className="sn-bar">
          <div style={{ display: "flex", alignItems: "center", gap: "4px", minWidth: 0 }}>
            <AppBack />
            <Link href="/" className="sn-brand" aria-label="LiveWell, home">
              <span className="sn-brand__name">LiveWell</span>
            </Link>
          </div>

          <div ref={doorsRef} data-nav-root="" className="desktop-nav sn-doors">
            {menuButton("explore", "Explore")}
            <Link
              href="/study/bible"
              data-nav=""
              className="sn-door-link"
              aria-current={current === "bible" ? "page" : undefined}
              onKeyDown={onBarKey(null)}
            >
              Bible
              <span className="sr-only">, Read the Study Bible</span>
            </Link>
            <Link
              href="/writing"
              data-nav=""
              className="sn-door-link"
              aria-current={current === "essays" ? "page" : undefined}
              onKeyDown={onBarKey(null)}
            >
              Essays
            </Link>
            {menuButton("books", "Books & Guides", true)}
            {menuButton("about", "About", true)}
          </div>

          <div className="sn-tools">
            <Link href="/help" className="sn-help">Find Help</Link>
            <button
              type="button"
              className="sn-search"
              aria-label="Search, or look up a passage"
              aria-expanded={searchOpen}
              aria-controls="site-search"
              onClick={(e) => (searchOpen ? setSearchOpen(false) : openSearch(e.currentTarget))}
            >
              <Search size={20} strokeWidth={1.75} aria-hidden />
            </button>
            <Link href="/subscribe" className="sn-subscribe sn-subscribe--phone">
              Subscribe
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              className="mobile-nav sn-search"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-panel"
              onClick={() => {
                setSearchOpen(false);
                setMobileOpen((v) => !v);
              }}
            >
              {mobileOpen ? <X size={22} strokeWidth={1.75} aria-hidden /> : <Menu size={22} strokeWidth={1.75} aria-hidden />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div id="mobile-nav-panel" className="sn-sheet" role="dialog" aria-label="Menu" aria-modal="false">
            <div className="sn-sheet-in">
              <form className="sn-sheet-search" role="search" onSubmit={handleSearch}>
                <label className="sr-only" htmlFor="sheet-search">
                  Search LiveWell
                </label>
                <input
                  id="sheet-search"
                  type="search"
                  value={searchQuery}
                  placeholder="Essays, a chapter, a question"
                  autoComplete="off"
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={prepareSearch}
                />
              </form>
              <details className="sn-fold">
                <summary>Explore</summary>
                {EXPLORE_COLUMNS.map((col) => (
                  <div key={col.title} className="sn-fold__group">
                    <p>{col.title}</p>
                    {col.links.map((item) => (
                      <Link key={item.href} href={item.href} onClick={closeAll}>
                        {item.name}
                      </Link>
                    ))}
                  </div>
                ))}
              </details>
              <Link className="sn-sheet-door" href="/study/bible" onClick={closeAll}>
                Bible
              </Link>
              <Link className="sn-sheet-door" href="/writing" onClick={closeAll}>
                Essays
              </Link>
              <details className="sn-fold">
                <summary>Books & Guides</summary>
                {BOOKS_LINKS.map((item) => (
                  <Link key={item.href} href={item.href} onClick={closeAll}>
                    {item.name}
                  </Link>
                ))}
              </details>
              <details className="sn-fold">
                <summary>About</summary>
                {ABOUT_LINKS.map((item) => (
                  <Link key={item.href} href={item.href} onClick={closeAll}>
                    {item.name}
                  </Link>
                ))}
              </details>
              <div className="sn-sheet-more">
                <Link href="/help" onClick={closeAll}>
                  Find Help
                </Link>
                <Link href="/my-library" onClick={closeAll}>
                  My Library
                </Link>
                <Link href="/explore" onClick={closeAll}>
                  Everything on LiveWell
                </Link>
                <Link href="/subscribe" className="sn-sheet-row--subscribe" onClick={closeAll}>
                  Subscribe
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {searchOpen && (
        <div className="sn-scrim" onClick={() => setSearchOpen(false)}>
          <div
            id="site-search"
            ref={searchPanelRef}
            className="sn-search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search the site"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={keepTabInSearch}
          >
            <form role="search" onSubmit={handleSearch}>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                aria-label="Search LiveWell"
                placeholder="An essay, a chapter, a book, a question"
                autoComplete="off"
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  prepareSearch();
                }}
                onFocus={prepareSearch}
              />
            </form>
            {(typedPassage || hits.length > 0) && (
              <ul className="sn-results">
                {typedPassage && !typedPassage.book && (
                  <li>
                    <Link href={typedPassage.href} onClick={closeAll}>
                      Open {typedPassage.label} in the Study Bible
                    </Link>
                  </li>
                )}
                {hits.map((hit) => (
                  <li key={hit.href}>
                    <Link href={hit.href} onClick={closeAll}>
                      <span>{hit.title}</span>
                      <small>{hit.sourceLabel}</small>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {searchQuery.trim() && (
              <Link className="sn-results__all" href={`/search?q=${encodeURIComponent(searchQuery.trim())}`} onClick={closeAll}>
                All results
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
