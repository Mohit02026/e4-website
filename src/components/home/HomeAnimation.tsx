"use client";

import { useEffect } from "react";
import { useHomeTimelines } from "@/lib/useHomeTimelines";
import { useGlitch } from "@/lib/useGlitch";

/**
 * Renders nothing — it only owns the homepage's scroll sequence and the glitch
 * flicker. Kept as a component so the sections and the circle overlay can both
 * stay server-rendered.
 */
export default function HomeAnimation() {
  // Scopes the transparent-navbar and hidden-nav-wordmark rules to this page,
  // the way the reference marks its homepage.
  useEffect(() => {
    document.body.classList.add("homepage_body");
    return () => document.body.classList.remove("homepage_body");
  }, []);

  useHomeTimelines();
  useGlitch();
  return null;
}
