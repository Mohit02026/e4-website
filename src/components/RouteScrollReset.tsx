"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getGsap } from "@/lib/gsap";

type LenisWindow = Window & {
  __lenis?: { scrollTo: (target: number, opts?: { immediate?: boolean }) => void };
};

/**
 * Resets scroll and re-measures ScrollTrigger on every client-side navigation.
 *
 * Without this, navigating from a scrolled position left the next page blank.
 * SmoothScroll only resets on mount, `load` and `pageshow` — none of which fire
 * on an App Router client transition — and it sets
 * `history.scrollRestoration = "manual"`, so the browser does not correct it
 * either. Lenis therefore kept the previous page's offset. Since the homepage is
 * several viewports tall and every `Reveal` block starts at opacity 0 until it
 * scrolls into view, the new page rendered far outside the viewport and looked
 * empty until a manual reload.
 *
 * Scroll has to go through Lenis: it owns the scroll position, and calling
 * window.scrollTo alone leaves Lenis's internal offset stale.
 */
export default function RouteScrollReset() {
  const pathname = usePathname();

  useEffect(() => {
    const { ScrollTrigger } = getGsap();
    const lenis = (window as LenisWindow).__lenis;

    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      // First paint, before SmoothScroll's effect has run. It resets on mount
      // anyway, so this only has to avoid starting mid-page.
      window.scrollTo(0, 0);
    }

    /* Two refreshes on purpose. The first fixes triggers that are already
       registered; the rAF one runs after sibling effects have built this
       route's timelines and the browser has laid the page out, so pin
       distances are measured against final geometry rather than the outgoing
       page's. */
    ScrollTrigger.refresh();
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
