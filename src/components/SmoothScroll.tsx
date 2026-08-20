"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { getGsap } from "@/lib/gsap";

/** Exposed for debugging and for the page-audit tooling to introspect. */
type LenisWindow = Window & { __lenis?: Lenis };

/**
 * Lenis inertial scrolling, driven off GSAP's ticker rather than its own RAF
 * loop so ScrollTrigger and Lenis never disagree about the current scroll
 * position mid-frame. Every scrub timing on the homepage was authored against
 * this — without it the same triggers read raw wheel deltas and step instead
 * of gliding.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const { gsap, ScrollTrigger } = getGsap();

    // The browser restoring a mid-page scroll position would fire the scroll
    // timelines out of order on reload.
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    const lenis = new Lenis();
    (window as LenisWindow).__lenis = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const forceScrollToTop = () => {
      lenis.scrollTo(0, { immediate: true });
      ScrollTrigger.refresh();
    };
    forceScrollToTop();

    window.addEventListener("load", forceScrollToTop);
    window.addEventListener("pageshow", forceScrollToTop);

    return () => {
      window.removeEventListener("load", forceScrollToTop);
      window.removeEventListener("pageshow", forceScrollToTop);
      gsap.ticker.remove(raf);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      delete (window as LenisWindow).__lenis;
    };
  }, []);

  return null;
}
