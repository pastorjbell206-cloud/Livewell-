/**
 * A lazy part of a page that the page can stand without: a drawing, a card,
 * the quick-search palette. React.lazy throws when its file does not arrive
 * (a weak signal, a firewall's challenge, a deploy between two clicks), and
 * the error climbs to the app's own boundary, so one missing picture used to
 * take the whole page down. This asks once more, then draws nothing.
 *
 * For parts, never for a page: a page that fails to load must say so.
 */
import { lazy, type ComponentType, type LazyExoticComponent } from "react";

const Nothing = () => null;
export const RETRY_MS = 1200;

export async function loadOptional<T>(load: () => Promise<{ default: T }>, fallback: T, wait = RETRY_MS): Promise<{ default: T }> {
  try {
    return await load();
  } catch {
    await new Promise((done) => setTimeout(done, wait));
    try {
      return await load();
    } catch {
      return { default: fallback };
    }
  }
}

export function optional<P>(load: () => Promise<{ default: ComponentType<P> }>): LazyExoticComponent<ComponentType<P>> {
  return lazy(() => loadOptional<ComponentType<P>>(load, Nothing as ComponentType<P>));
}
