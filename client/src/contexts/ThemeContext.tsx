import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { readStoredJSON, writeStoredJSON } from "@/lib/storage";

/**
 * Light or dark. A reader's own choice wins; with none (or "system"), the page
 * follows the device's prefers-color-scheme and changes with it. The choice is
 * kept on this device only (THEME_KEY). client/index.html sets the same class
 * before the first paint from the same key, so a page never shows light and
 * then dark. The admin is a light workspace whatever the choice
 * (.admin-scope in index.css; the head script and applyTheme leave /admin
 * light too).
 */
export type ThemeChoice = "system" | "light" | "dark";
type Theme = "light" | "dark";

/** Read by the inline script in client/index.html too: change both together. */
export const THEME_KEY = "livewell-theme-v1";

const isChoice = (x: unknown): x is ThemeChoice => x === "system" || x === "light" || x === "dark";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function systemDark(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(DARK_QUERY).matches;
  } catch {
    return false;
  }
}

export function resolveTheme(choice: ThemeChoice, deviceDark: boolean): Theme {
  return choice === "dark" || (choice === "system" && deviceDark) ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const dark = theme === "dark" && !window.location.pathname.startsWith("/admin");
  root.classList.toggle("dark", dark);
  // Form controls and scrollbars follow; in light the property stays unset, as it always was.
  root.style.colorScheme = dark ? "dark" : "";
}

interface ThemeContextType {
  /** What the page shows now. */
  theme: Theme;
  /** What the reader chose: the device's setting, light, or dark. */
  choice: ThemeChoice;
  setChoice: (c: ThemeChoice) => void;
  /** False when the choice could not be kept on this device (private mode, storage full). */
  saved: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoiceState] = useState<ThemeChoice>(() => readStoredJSON(THEME_KEY, isChoice, "system"));
  const [deviceDark, setDeviceDark] = useState<boolean>(systemDark);
  const [saved, setSaved] = useState(true);
  const theme = resolveTheme(choice, deviceDark);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Follow the device while the reader has not chosen.
  useEffect(() => {
    if (choice !== "system" || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    let mq: MediaQueryList;
    try {
      mq = window.matchMedia(DARK_QUERY);
    } catch {
      return;
    }
    const on = () => setDeviceDark(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, [choice]);

  const setChoice = useCallback((c: ThemeChoice) => {
    setChoiceState(c);
    setSaved(writeStoredJSON(THEME_KEY, c));
  }, []);

  return <ThemeContext.Provider value={{ theme, choice, setChoice, saved }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
