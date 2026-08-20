"use client";

import { useEffect, useRef, useState } from "react";
import { getGsap } from "@/lib/gsap";
import { SERVICES_DIAGRAM } from "@/lib/content";

const POSITIONS: Array<{ top?: string; bottom?: string; left?: string; right?: string }> = [
  { top: "-1rem", left: "20.5%" },
  { top: "-1rem", right: "20.5%" },
  { top: "24.5%", right: "0" },
  { bottom: "24.5%", right: "0" },
  { bottom: "-1rem", right: "20.5%" },
  { bottom: "-1rem", left: "20.5%" },
  { bottom: "24.5%", left: "0" },
  { top: "24.5%", left: "0" },
];

function isInRange(angle: number, start: number, end: number) {
  if (start > end) return angle >= start || angle <= end;
  return angle >= start && angle <= end;
}

export default function RotatingDiagram() {
  const contentRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth <= 991) return;

    const { gsap } = getGsap();

    const pulse = gsap.to(dotRef.current, {
      scale: 1.2,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    function handleMouseMove(e: MouseEvent) {
      const el = contentRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      const dx = e.clientX - center.x;
      const dy = e.clientY - center.y;
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      const normalized = angle < 0 ? angle + 360 : angle;

      gsap.set(lineRef.current, { rotation: normalized });
      gsap.set(circleRef.current, { rotation: normalized });

      const idx = SERVICES_DIAGRAM.findIndex((s) => isInRange(normalized, s.angles[0], s.angles[1]));
      if (idx !== -1) setActiveIndex(idx);
    }

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      pulse.kill();
    };
  }, []);

  const total = SERVICES_DIAGRAM.length;
  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  return (
    <>
      {/* Mobile / tablet: plain stacked list */}
      <div className="grid gap-6 sm:grid-cols-2 lg:hidden">
        {SERVICES_DIAGRAM.map((service) => (
          <div key={service.key} className="border border-line/20 p-6">
            <h3 className="text-lg">{service.title}</h3>
            <p className="mt-2 text-sm text-text-muted">{service.description}</p>
          </div>
        ))}
      </div>

      {/* Desktop: mouse-driven rotating diagram */}
      <div
        ref={contentRef}
        className="relative mx-auto hidden min-h-[90svh] w-full max-w-3xl items-center justify-center lg:flex"
      >
        <div
          ref={circleRef}
          className="relative flex h-[18.25rem] w-[18.25rem] items-center justify-center overflow-hidden rounded-full bg-line"
        >
          <div className="h-full w-full opacity-40" />
        </div>

        <div
          ref={lineRef}
          className="absolute left-1/2 top-1/2 h-px w-[25vw] origin-left"
          style={{ transform: "translate(0)" }}
        >
          <div className="absolute inset-0 bg-line" />
          <span className="absolute left-[8.85rem] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-accent blur-[2px]" />
          <span
            ref={dotRef}
            className="absolute -left-2.5 top-1/2 z-10 h-5 w-5 -translate-y-1/2 rounded-full bg-accent blur-[5px]"
          />
        </div>

        <div className="absolute inset-0">
          {SERVICES_DIAGRAM.map((service, i) => {
            const state = i === activeIndex ? 1 : i === prevIndex || i === nextIndex ? 0.25 : 0;
            return (
              <div
                key={service.key}
                className="absolute flex max-w-[22rem] flex-col gap-3 transition-opacity duration-300"
                style={{ ...POSITIONS[i], opacity: state }}
              >
                <h3 className="text-lg">{service.title}</h3>
                <p className="text-sm text-text-muted">{service.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
