/** Keep the page palette and optional entrance effects in step with navigation. */
import { useEffect } from "react";
import { useLocation } from "wouter";
import { markArea } from "@/lib/area";

let previousPath: string | undefined;
const entries = ":scope > section, .lw-sec-head, .ac-map, .home-books, .ed-list, .lw-rooms, .go-deeper";

export default function AreaMark() {
  const [path] = useLocation();
  useEffect(() => {
    markArea(path);
    const changed = previousPath !== undefined && previousPath !== path;
    previousPath = path;
    const main = document.querySelector<HTMLElement>("main.lw-main");
    if (!main || !window.matchMedia || document.documentElement.dataset.area === "help") return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    // Wait for the route's content. Observe only initially off-screen groups,
    // never the individual rows in a long essay, word list or chapter.
    let observer: IntersectionObserver | undefined;
    let waiting: MutationObserver | undefined;
    const stop = () => {
      observer?.disconnect();
      waiting?.disconnect();
      main.classList.remove("lw-page-in");
      main.querySelectorAll(".lw-arrive").forEach(el => el.classList.remove("lw-arrive"));
    };
    const start = () => {
      if (main.querySelector("[data-lw-loading]") && window.MutationObserver) {
        if (!waiting) {
          waiting = new MutationObserver(start);
          waiting.observe(main, { childList: true, subtree: true, attributeFilter: ["data-lw-loading"] });
        }
        return;
      }
      waiting?.disconnect();
      if (!motion.matches) return;
      if (changed && !window.location.hash && window.scrollY < 2) main.classList.add("lw-page-in");
      if (!window.IntersectionObserver) return;
      observer = new IntersectionObserver((records, io) => {
        for (const record of records) {
          if (!record.isIntersecting) continue;
          const el = record.target;
          io.unobserve(el);
          if (motion.matches && !el.matches(":focus-within") && record.boundingClientRect.top > window.innerHeight * .5) {
            el.classList.add("lw-arrive");
          }
        }
      }, { rootMargin: "0px 0px -16px" });
      const watched = new Set<HTMLElement>();
      for (const section of main.querySelectorAll<HTMLElement>(entries)) {
        if (section.getBoundingClientRect().top < window.innerHeight) continue;
        let parent = section.parentElement;
        while (parent && parent !== main && !watched.has(parent)) parent = parent.parentElement;
        if (parent !== main) continue;
        watched.add(section);
        observer.observe(section);
      }
    };
    // Removing the class prevents a second entrance on blur or when the OS
    // switches motion back on. Never depend on an animation to show content.
    const finish = (event: AnimationEvent) => {
      if (event.animationName === "lw-page-in") main.classList.remove("lw-page-in");
      if (event.animationName === "lw-section-in" && event.target instanceof Element) {
        event.target.classList.remove("lw-arrive");
      }
    };
    main.addEventListener("animationend", finish);
    main.addEventListener("animationcancel", finish);
    motion.addEventListener?.("change", stop);
    start();
    return () => {
      stop();
      motion.removeEventListener?.("change", stop);
      main.removeEventListener("animationend", finish);
      main.removeEventListener("animationcancel", finish);
    };
  }, [path]);
  return null;
}
