"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Fade-and-rise on scroll into view.
 *
 * Was framer-motion's `whileInView`, which was the library's only remaining use
 * in the codebase — roughly 340KB of client JavaScript for one fade. The same
 * effect is an IntersectionObserver and a CSS transition, so the dependency is
 * gone entirely.
 *
 * Timing, distance and easing are unchanged from the framer version: 48px rise,
 * 0.98 scale, 0.8s on cubic-bezier(0.22, 1, 0.36, 1), triggering once when the
 * element is 10% inside the viewport.
 */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // No observer (very old browsers, some crawlers): show it rather than
    // leaving the page blank.
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("reveal--in");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("reveal--in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "-10% 0px -10% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className ? `reveal ${className}` : "reveal"}
      style={delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
