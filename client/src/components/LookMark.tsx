/**
 * Keeps `data-area` on <html> in step with the address (lib/look.ts), and on a
 * redesign preview shows a small switch for comparing the three looks. On the
 * live site (no `data-look`) it renders nothing.
 */
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { LOOKS, LOOK_NAMES, chooseLook, currentLook, markArea, type Look } from "@/lib/look";

export default function LookMark() {
  const [path] = useLocation();
  const [look, setLook] = useState<Look | null>(currentLook);
  useEffect(() => markArea(path), [path]);
  if (!look) return null;
  return (
    <div className="look-switch" role="group" aria-label="Preview: compare the three looks">
      <span className="look-switch__label">Look</span>
      {LOOKS.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={look === l}
          onClick={() => {
            chooseLook(l);
            setLook(l);
          }}
        >
          <span aria-hidden="true">{l === "now" ? "Now" : l.toUpperCase()}</span>
          <span className="sr-only">{LOOK_NAMES[l]}</span>
        </button>
      ))}
    </div>
  );
}
