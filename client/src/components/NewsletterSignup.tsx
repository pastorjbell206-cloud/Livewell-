/**
 * NewsletterSignup — the one signup form on the live pages.
 *
 * The address posts straight to Substack. This component does not call
 * subscribers.subscribe, does not store the address, and does not claim
 * the subscription succeeded. audienceType stays on the props so existing
 * call sites still type-check; it is not sent anywhere.
 */
import { Mail } from "lucide-react";

import { SubstackSignupForm } from "@/components/SubstackSignupForm";

interface NewsletterSignupProps {
  variant?: "inline" | "footer" | "minimal";
  title?: string;
  description?: string;
  /** Where this signup was placed; helps with conversion attribution. */
  source?: string;
  /**
   * Kept so the existing call sites still type-check. The site does not
   * store the address, so this value is not recorded.
   */
  audienceType?: "skeptic" | "christian" | "pastor" | "exploring";
}

export function NewsletterSignup({
  variant = "inline",
  title = "New essays by email, through Substack",
  description = "Leave your email here and finish on Substack, where the essays are sent from. You can unsubscribe there at any time.",
  source,
}: NewsletterSignupProps) {
  const form = (
    <>
      <SubstackSignupForm source={source ?? "unknown"} tone={variant === "footer" ? "dark" : "light"} />
      <p className={variant === "footer" ? "ss-note ss-note--dark" : "ss-note"}>Substack will email you a link to confirm.</p>
    </>
  );

  if (variant === "footer") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Mail size={18} aria-hidden style={{ color: "var(--mustard)" }} />
          <span
            style={{
              fontFamily: "var(--F)",
              fontWeight: 500,
              fontSize: "16px",
              color: "var(--charcoal-fg)",
            }}
          >
            {title}
          </span>
        </div>
        {form}
      </div>
    );
  }

  if (variant === "minimal") {
    return <div style={{ maxWidth: "420px" }}>{form}</div>;
  }

  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderLeft: "2px solid var(--mustard)",
        padding: "var(--s-4)",
        borderRadius: "var(--radius-sm)",
      }}
    >
      <h3
        style={{
          fontFamily: "var(--F)",
          fontSize: "22px",
          fontWeight: 500,
          color: "var(--ink)",
          marginBottom: "8px",
          letterSpacing: "-0.01em",
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: "14px",
          lineHeight: 1.6,
          color: "var(--ink-muted)",
          marginBottom: "16px",
          maxWidth: "55ch",
        }}
      >
        {description}
      </p>
      {form}
    </div>
  );
}

export default NewsletterSignup;
