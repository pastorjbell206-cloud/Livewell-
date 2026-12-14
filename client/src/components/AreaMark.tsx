/** Keep the page palette and optional entrance effects in step with navigation. */
import { useEffect } from "react";
import { useLocation } from "wouter";
import { markArea } from "@/lib/area";

let previousPath: string | undefined;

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
    if (changed && !window.location.hash) {
      main.classList.remove("lw-page-in");
      main.classList.add("lw-page-in");
    }
    if (!window.IntersectionObserver) return;
    const sections = main.querySelectorAll<HTMLElement>(
      ":scope > section, .lw-sec-head, .ac-map, .home-books, .ed-list, .lw-rooms, .go-deeper"
    );
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (motion.matches && entry.boundingClientRect.top > window.innerHeight * 0.5) {
          entry.target.classList.add("lw-arrive");
        }
      }
    }, { rootMargin: "0px 0px -24px" });
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top >= window.innerHeight) observer.observe(section);
    });
    return () => {
      observer.disconnect();
      main.classList.remove("lw-page-in");
      sections.forEach((section) => section.classList.remove("lw-arrive"));
    };
  }, [path]);
  return null;
}
