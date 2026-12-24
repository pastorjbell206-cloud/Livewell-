import { useEffect, useMemo, useRef, useState } from "react";
import { Command } from "cmdk";
import { useLocation } from "wouter";
import { findEntries } from "@/lib/searchMend";
import { groupSearchHits, loadSiteSearchEntries } from "@/lib/loadSiteSearch";
import {
  loadPassageParser,
  passageFor,
  type PassageMatch,
  type SearchEntry,
} from "@/lib/siteSearch";

const STATIC_PAGES: { label: string; path: string }[] = [
  { label: "Home", path: "/" },
  { label: "Writing", path: "/writing" },
  { label: "Books", path: "/books" },
  { label: "Tools", path: "/tools" },
  { label: "Study", path: "/study" },
  { label: "About", path: "/about" },
];

export default function CommandPalette({ defaultOpen = false }: { defaultOpen?: boolean }) {
  // defaultOpen lets Layout's lazy-mount open the palette on the same ⌘K
  // that mounted it (this component's own listener attaches too late for
  // that first press).
  const [open, setOpen] = useState(defaultOpen);
  // Focus restoration: remember what had focus when the palette opened and hand
  // it back on close (dialog pattern; the Input autofocuses on open).
  const lastFocused = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open) {
      lastFocused.current = document.activeElement as HTMLElement | null;
    } else {
      lastFocused.current?.focus?.();
      lastFocused.current = null;
    }
  }, [open]);
  const [input, setInput] = useState("");
  const [, navigate] = useLocation();
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const [entriesReady, setEntriesReady] = useState(false);
  const [parser, setParser] = useState<Awaited<ReturnType<typeof loadPassageParser>> | null>(null);

  // Global ⌘K / Ctrl+K shortcut + Escape close.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // The same corpus and passage parser as the header search and /search.
  useEffect(() => {
    if (!open) return;
    let live = true;
    loadSiteSearchEntries()
      .then((list) => { if (live) { setEntries(list); setEntriesReady(true); } })
      .catch(() => { if (live) setEntriesReady(true); });
    loadPassageParser().then((p) => { if (live) setParser(p); }).catch(() => {});
    return () => { live = false; };
  }, [open]);

  const query = input.trim();
  const passage: PassageMatch | null = parser && query ? passageFor(query, parser) : null;
  const found = useMemo(() => (query.length > 1 ? findEntries(entries, query, 24).items : []), [entries, query]);
  const groups = useMemo(() => groupSearchHits(found), [found]);

  const close = () => {
    setOpen(false);
    setInput("");
  };

  const go = (path: string) => {
    navigate(path);
    close();
  };

  if (!open) return null;

  const searching = query.length > 1;
  const nothing = searching && entriesReady && !passage && found.length === 0;

  return (
    <div
      role="presentation"
      onClick={close}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "14vh 16px 16px",
        background: "rgba(20, 17, 12, 0.55)",
        backdropFilter: "blur(2px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search the site"
        onKeyDown={(e) => {
          // The input is the palette's only tabbable element (results are
          // arrow-key driven), so containing Tab completes the focus trap.
          if (e.key === "Tab") e.preventDefault();
        }}
        style={{
          width: "100%",
          maxWidth: 560,
          background: "var(--card)",
          border: "1px solid var(--line)",
          borderRadius: 10,
          boxShadow: "var(--shadow-modal)",
          overflow: "hidden",
        }}
      >
        <Command
          label="Command palette"
          shouldFilter={false}
          style={{ width: "100%", fontFamily: "var(--U)" }}
        >
          <div
            style={{
              borderBottom: "1px solid var(--line)",
              padding: "0 16px",
            }}
          >
            <Command.Input
              autoFocus
              value={input}
              onValueChange={setInput}
              aria-label="Search essays, books, tools, and pages"
              placeholder="Search essays, books, tools, pages…"
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                background: "transparent",
                color: "var(--ink)",
                fontFamily: "var(--U)",
                fontSize: 16,
                lineHeight: 1.6,
                padding: "18px 0",
                caretColor: "var(--mustard)",
              }}
            />
          </div>

          <Command.List
            style={{
              maxHeight: 380,
              overflowY: "auto",
              padding: 8,
            }}
          >
            {nothing && (
              <Command.Empty
                style={{
                  padding: "24px 12px",
                  textAlign: "center",
                  color: "var(--ink-muted)",
                  fontSize: 14,
                }}
              >
                Nothing found for "{query}"
              </Command.Empty>
            )}

            {searching && !entriesReady && (
              <div
                style={{
                  padding: "20px 12px",
                  textAlign: "center",
                  color: "var(--ink-muted)",
                  fontSize: 14,
                }}
              >
                Searching…
              </div>
            )}

            {passage && (
              <ResultGroup heading="Bible">
                <ResultItem
                  title={passage.label}
                  label="Passage"
                  value={`passage ${passage.label} ${query}`}
                  onSelect={() => go(passage.href)}
                />
              </ResultGroup>
            )}

            {groups.map((g) => (
              <ResultGroup heading={g.label} key={g.label}>
                {g.items.map((r) => (
                  <ResultItem
                    key={`${r.href}|${r.title}`}
                    title={r.title}
                    label={g.label}
                    value={`${g.label} ${r.title} ${r.href}`}
                    onSelect={() => go(r.href)}
                  />
                ))}
              </ResultGroup>
            ))}

            {searching && found.length > 0 && (
              <ResultGroup heading="All results">
                <ResultItem
                  title={`See all results for "${query}"`}
                  label="Search"
                  value={`see all ${query}`}
                  onSelect={() => go(`/search?q=${encodeURIComponent(query)}`)}
                />
              </ResultGroup>
            )}

            {!searching && (
              <ResultGroup heading="Go to">
                {STATIC_PAGES.map((p) => (
                  <ResultItem
                    key={`page-${p.path}`}
                    value={`page ${p.label} ${p.path}`}
                    title={p.label}
                    label="Page"
                    onSelect={() => go(p.path)}
                  />
                ))}
              </ResultGroup>
            )}
          </Command.List>

          <div
            style={{
              borderTop: "1px solid var(--line)",
              padding: "10px 16px",
              display: "flex",
              justifyContent: "flex-end",
              fontFamily: "var(--U)",
              fontSize: 11,
              letterSpacing: "0.04em",
              color: "var(--ink-muted)",
            }}
          >
            <span>&#8984;K to open &middot; Esc to close</span>
          </div>
        </Command>
      </div>
    </div>
  );
}

function ResultGroup({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <Command.Group
      heading={heading}
      style={{
        padding: "6px 4px",
      }}
    >
      <div
        style={{
          fontFamily: "var(--U)",
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "var(--ink-muted)",
          padding: "6px 10px 4px",
        }}
      >
        {heading}
      </div>
      {children}
    </Command.Group>
  );
}

function ResultItem({
  title,
  label,
  value,
  onSelect,
}: {
  title: string;
  label: string;
  value?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={value ?? title}
      onSelect={onSelect}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 12px",
        borderRadius: 6,
        cursor: "pointer",
      }}
    >
      <span
        style={{
          fontFamily: "var(--F)",
          fontSize: 17,
          color: "var(--ink)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </span>
      <span
        style={{
          fontFamily: "var(--U)",
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--ink-muted)",
          flexShrink: 0,
        }}
      >
        {label}
      </span>
    </Command.Item>
  );
}
