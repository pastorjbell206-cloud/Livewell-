import type { ReactNode } from "react";
import MinimalNav from "./MinimalNav";
import Footer from "./Footer";
import PersistentHelpTab from "@/components/PersistentHelpTab";
import BackToTop from "./BackToTop";
import ClusterMain from "./ClusterMain";
import AreaMark from "./AreaMark";

export default function Layout({
  children,
  hideFooterSignup = false,
}: {
  children: ReactNode;
  /** A page with its own signup passes this so the footer does not add a second email field. */
  hideFooterSignup?: boolean;
}) {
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
    </div>
  );
}
