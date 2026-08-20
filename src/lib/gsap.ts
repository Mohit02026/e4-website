"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function getGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
    // Expose globally, matching how CDN-loaded GSAP behaves (and how the
    // reference site ships it) so devtools/audits can introspect it.
    Object.assign(window, { gsap, ScrollTrigger });
  }
  return { gsap, ScrollTrigger };
}
