/**
 * One email field that posts straight to Substack.
 *
 * Same request Substack's own embed makes (POST /api/v1/free?nojs=true).
 * The browser leaves for Substack's confirmation screen. This component
 * never calls our subscribers.subscribe procedure, never reads the response,
 * and never claims the subscription succeeded. The address is not sent to
 * analytics: the event is the source only.
 */
import { useId } from "react";
import { firstTouch, firstTouchLabel } from "@/lib/firstTouch";
import { SUBSTACK_URL } from "@/lib/site";
import { trackNewsletterSignupStarted } from "@/lib/telemetry";
import "./SubstackSignupForm.css";

export const SUBSTACK_SIGNUP_ACTION = `${SUBSTACK_URL}/api/v1/free?nojs=true`;

export function SubstackSignupForm({
  source,
  buttonLabel = "Subscribe",
  tone = "light",
}: {
  source: string;
  buttonLabel?: string;
  tone?: "light" | "dark";
}) {
  const id = useId();
  return (
    <form
      method="post"
      action={SUBSTACK_SIGNUP_ACTION}
      className={tone === "dark" ? "ss-form ss-form--dark" : "ss-form"}
      onSubmit={(e) => {
        const f = e.currentTarget;
        const set = (name: string, value: string) => {
          const el = f.elements.namedItem(name);
          if (el instanceof HTMLInputElement) el.value = value;
        };
        const here = typeof location === "undefined" ? "" : location.href;
        set("current_url", here);
        // The page that brought the reader to the site, not this one: it is
        // what Substack's subscriber report shows as the start of the visit.
        set("first_url", firstTouch()?.url ?? here);
        trackNewsletterSignupStarted(source, firstTouchLabel());
      }}
    >
      <input type="hidden" name="source" value="embed" />
      <input type="hidden" name="first_url" />
      <input type="hidden" name="current_url" />
      <input type="hidden" name="current_referrer" defaultValue={typeof document === "undefined" ? "" : document.referrer} />
      <label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </label>
      <input
        id={`${id}-email`}
        type="email"
        name="email"
        required
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        className="ss-form__field"
      />
      <button type="submit" className="btn ss-form__go">
        {buttonLabel}
      </button>
    </form>
  );
}
