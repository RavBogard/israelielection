export const privateAnalyticsPath = (path: string) =>
  /\/(?:subscriptions)\/(?:confirm|preferences|unsubscribe)(?:\/|$)/.test(
    path,
  ) ||
  // A widget on someone else's site: its readers are that site's, so no tag, no cookie, and no visits counted as ours.
  /^\/(?:(?:he|ar|fa|de|fr|zh)\/)?embed(?:\/|$)/.test(path) ||
  /^\/(?:(?:he|ar|fa|de|fr|zh)\/)?(?:match|corrections)(?:\/|$)/.test(path);

/** Also a correction report opened from another page: its address carries that page's, with the reader's own choices in it. */
export const privateAnalyticsUrl = (url: URL) =>
  privateAnalyticsPath(url.pathname) || (/\/widgets\/?$/.test(url.pathname) && url.searchParams.has("url"));

/** Disable before native history updates, including when gtag wraps our wrapper.
 * The flag stays latched for this document so later page-referrer events cannot
 * disclose the previous answer/token URL. A full document load resets it.
 * https://developers.google.com/tag-platform/security/guides/privacy
 */
export function privateAnalyticsReferrer(referrer: string, origin: string) {
  try {
    const url = new URL(referrer);
    return url.origin === origin && privateAnalyticsUrl(url);
  } catch {
    return false;
  }
}
export function installAnalyticsPrivacyGuard(
  target: Window,
  measurementId: string,
  onDisabled?: () => void,
) {
  const suppress = () => {
    (target as unknown as Record<string, unknown>)[
      `ga-disable-${measurementId}`
    ] = true;
    onDisabled?.();
  };
  const disable = (url?: string | URL | null) => {
    if (
      privateAnalyticsUrl(
        new URL(url ?? target.location.href, target.location.href),
      )
    )
      suppress();
  };
  disable();
  if (
    privateAnalyticsReferrer(
      target.document?.referrer ?? "",
      new URL(target.location.href).origin,
    )
  )
    suppress();
  const cleanups = (["pushState", "replaceState"] as const).map((method) => {
    const original = target.history[method];
    const guarded: History[typeof method] = function (...args) {
      disable(args[2]);
      return original.apply(target.history, args);
    };
    target.history[method] = guarded;
    return () => {
      if (target.history[method] === guarded) target.history[method] = original;
    };
  });
  const pop = () => disable();
  target.addEventListener("popstate", pop, true);
  return () => {
    cleanups.forEach((cleanup) => cleanup());
    target.removeEventListener("popstate", pop, true);
  };
}
