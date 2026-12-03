/**
 * track: one funnel for analytics events.
 *
 * The site is a static export and analytics are off unless
 * NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set (see AGENTS.md). Vendor scripts
 * may also be blocked, so every call is a safe no-op when the vendor
 * global is missing.
 */

type EventProps = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: EventProps }) => void;
  }
}

/**
 * Fire a named event. Safe before vendor scripts load and during SSR.
 *
 * @param name  short snake_case event name
 * @param props optional payload
 */
export function trackEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.plausible === "function") {
      window.plausible(name, { props });
    }
  } catch {
    // Analytics must never break the page.
  }
}

/**
 * Click delegation: any element with `data-track-event="name"` fires that
 * event on click, with `data-track-source` as the `source` prop. Returns
 * the unbind function.
 */
export function autoWireTracking(): () => void {
  if (typeof document === "undefined") return () => {};
  const onClick = (e: MouseEvent) => {
    const target = e.target as Element | null;
    const el = target?.closest<HTMLElement>("[data-track-event]");
    if (!el) return;
    const name = el.dataset.trackEvent;
    if (!name) return;
    trackEvent(name, el.dataset.trackSource ? { source: el.dataset.trackSource } : {});
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}
