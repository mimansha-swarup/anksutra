import { useSyncExternalStore } from "react";
import { parseReport, reportHref } from "@/lib/report-link";

const SEEN = "report-seen";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(SEEN, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(SEEN, onChange);
  };
}

/** Links made before December 2026 have the details after "?" and end in #profile. */
function readAddress(): string {
  const { hash, search } = window.location;
  if (hash.includes("=") || !search) return hash.slice(1);
  return `${search.slice(1)}${hash ? "&seen=1" : ""}`;
}

/** The details in the address, or null until the page is running in the browser. */
export function useReport() {
  const address = useSyncExternalStore(subscribe, readAddress, () => null);
  return address === null ? null : { address, ...parseReport(address) };
}

/** Notes in the address that the reveal has played, so a reload or Back doesn't play it again. */
export function markSeen(locale: string) {
  window.history.replaceState(window.history.state, "", reportHref(locale, parseReport(readAddress()), { seen: true }));
  window.dispatchEvent(new Event(SEEN));
}
