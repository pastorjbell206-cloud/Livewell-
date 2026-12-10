/**
 * A tap-only way to any chapter (redesign Round 3): the chapter's title opens
 * a sheet with the 66 books in their seven sections; a tap on a book shows its
 * chapters as a grid, the one open now marked, and each chapter this device has
 * marked read (lib/bible-notes, readProgress) carrying a tick. Nothing to type,
 * nothing stored.
 */
import { useRef, useState } from "react";
import { Link } from "wouter";
import { Check, ChevronDown, ChevronLeft, X } from "lucide-react";
import { chapterHref, type BibleBook } from "@/lib/bible";
import { readProgress } from "@/lib/bible-notes";
import { CANON_SECTIONS } from "./bookFacts";
import "./chapter-picker.css";

export default function ChapterPicker({ books, book, chapter }: { books: BibleBook[]; book: BibleBook; chapter: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<BibleBook | null>(null);
  const [read, setReadSet] = useState<Set<string>>(() => new Set());

  const open = () => {
    setShown(book);
    setReadSet(readProgress());
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" className="cp-open" onClick={open} aria-haspopup="dialog">
        Choose a chapter <ChevronDown size={16} strokeWidth={2} aria-hidden />
      </button>
      <dialog
        ref={dialog}
        className="cp-sheet"
        aria-labelledby="cp-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="cp-in">
          <div className="cp-top">
            {shown ? (
              <button type="button" className="cp-icon" onClick={() => setShown(null)} aria-label="All the books">
                <ChevronLeft size={20} aria-hidden />
              </button>
            ) : (
              <span className="cp-icon cp-icon--blank" aria-hidden />
            )}
            <h2 id="cp-title" className="cp-title">
              {shown ? shown.name : "Pick a book"}
            </h2>
            <button type="button" className="cp-icon" onClick={close} aria-label="Close">
              <X size={20} aria-hidden />
            </button>
          </div>
          {shown ? (
            <ol className="cp-grid" aria-label={`Chapters of ${shown.name}`}>
              {Array.from({ length: shown.chapters }, (_, i) => i + 1).map((c) => {
                const here = shown.slug === book.slug && c === chapter;
                const done = read.has(`${shown.slug}/${c}`);
                return (
                  <li key={c}>
                    <Link
                      href={chapterHref(shown.slug, c)}
                      onClick={close}
                      className={`cp-ch${here ? " is-here" : ""}${done ? " is-read" : ""}`}
                      aria-current={here ? "page" : undefined}
                      aria-label={`${shown.name} ${c}${done ? ", marked read" : ""}${here ? ", open now" : ""}`}
                    >
                      {c}
                      {done && <Check className="cp-tick" size={12} strokeWidth={3} aria-hidden />}
                    </Link>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="cp-books">
              {CANON_SECTIONS.map((s) => (
                <div key={s.id} role="group" aria-labelledby={`cp-sec-${s.id}`}>
                  <p className="cp-sec" id={`cp-sec-${s.id}`}>
                    {s.label}
                  </p>
                  <ul className="cp-list">
                    {books.slice(s.from, s.to + 1).map((b) => (
                      <li key={b.slug}>
                        <button type="button" className={`cp-book${b.slug === book.slug ? " is-here" : ""}`} onClick={() => setShown(b)}>
                          {b.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
