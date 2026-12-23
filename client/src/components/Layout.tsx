import { optional } from "@/lib/optional";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import MinimalNav from "./MinimalNav";
import Footer from "./Footer";
import PersistentHelpTab from "@/components/PersistentHelpTab";
import BackToTop from "./BackToTop";
import ClusterMain from "./ClusterMain";
import AreaMark from "./AreaMark";

// The palette (and the cmdk dependency it drags in) loads on the first ⌘K /
// Ctrl+K, not on every page. Until then this listener is the only cost.
const CommandPalette = optional(() => import("./CommandPalette"));

export default function Layout({
  children,
  hideFooterSignup = false,
}: {
  children: ReactNode;
  /** A page with its own signup passes this so the footer does not add a second email field. */
  hideFooterSignup?: boolean;
}) {
  const [paletteReady, setPaletteReady] = useState(false);
  useEffect(() => {
    if (paletteReady) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteReady(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteReady]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <a href="#main" className="skip-link">Skip to content</a>
      <AreaMark />
      <MinimalNav />
      <main id="main" className="lw-main" tabIndex={-1} style={{ flex: 1 }}>
        {children}
        <ClusterMain />
      </main>
      <PersistentHelpTab />
      <BackToTop />
      <Footer hideSignup={hideFooterSignup} />
      {paletteReady && (
        <Suspense fallback={null}>
          <CommandPalette defaultOpen />
        </Suspense>
      )}
    </div>
  );
}
