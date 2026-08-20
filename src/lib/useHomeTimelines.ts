"use client";

import { useLayoutEffect } from "react";
import { getGsap } from "@/lib/gsap";
import { buildMobileTimelines } from "@/lib/homeTimelinesMobile";

/**
 * The homepage scroll sequence, ported from the reference site's main.js.
 *
 * Every trigger, threshold, easing and magic number here is the source's — see
 * reference-spec.md §3 for the annotated original. The values are tightly
 * coupled to the section min-heights in HomeSections.tsx and the geometry in
 * circle.css, so none of the three can be tuned in isolation.
 *
 * Selectors are global class names rather than refs, deliberately: the whole
 * point of this architecture is that one circle in a fixed overlay is driven by
 * triggers living in a completely different part of the tree.
 */

const DESKTOP_BREAKPOINT = 992;

/** Degrees the spokes sweep during the brand carousel. */
const AMOUNT_TO_ROTATE = 192;

export function useHomeTimelines() {
  useLayoutEffect(() => {
    const { gsap, ScrollTrigger } = getGsap();

    if (!document.querySelector(".circle-section")) return;

    // iOS collapses/expands the address bar on scroll, which fires resize and
    // makes ScrollTrigger re-measure mid-sequence. Without this the pinned
    // rotation jumps on every toolbar change.
    ScrollTrigger.config({ ignoreMobileResize: true });

    const body = document.body;
    const isMobile = window.innerWidth < DESKTOP_BREAKPOINT;

    /**
     * Spoke lines must always span the screen no matter how the circle is
     * rotated, so they're sized to the viewport diagonal with headroom rather
     * than to the circle.
     */
    const setSliceLineWidth = () => {
      const diagonal =
        Math.sqrt(window.innerWidth ** 2 + window.innerHeight ** 2) * 1.2;
      document
        .querySelectorAll<HTMLElement>(".slice-line-divider")
        .forEach((line) => {
          line.style.width = `${diagonal}px`;
        });
    };

    setSliceLineWidth();
    ScrollTrigger.addEventListener("refreshInit", setSliceLineWidth);

    let disposeMobile: (() => void) | undefined;

    const ctx = gsap.context(() => {
      // The reference ships a genuinely separate sequence below 992px rather
      // than scaling this one down — different sizes, thresholds, reveal
      // envelope, and no trigonometry carousel. See homeTimelinesMobile.ts.
      if (isMobile) {
        disposeMobile = buildMobileTimelines(gsap, ScrollTrigger);
        return;
      }

      const circle = document.querySelector<HTMLElement>(".circle-section");
      const borderContainer = document.querySelector(".page_border_container");
      const contactSection = document.querySelector(".section_contact_form");

      /* 3.1 — hero wordmark shrinks into the navbar ------------------------ */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".hero_section",
            start: "top top",
            end: "bottom 55%",
            scrub: true,
          },
        })
        .to(".hero_title", { paddingTop: "0.5rem", fontSize: "3rem", top: 0 })
        .to(".hero_title_heading", { height: "1.5vw" }, "<");

      /* 3.2 — the ring pair un-rotates from its -45deg rest state ---------- */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".hero_section",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })
        .to(".circle-section-container", { rotate: 0, ease: "power2.out" });

      /* 3.3 — the two rings converge into one ------------------------------ */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".intersection_triggger",
            start: "top bottom",
            end: "+=300%",
            scrub: true,
          },
        })
        .to(".circle-section, .init-circle-section", {
          width: "45vw",
          height: "45vw",
          top: "0vw",
          rotate: "45deg",
          duration: 2,
          ease: "power2.out",
        })
        .fromTo(
          ".text-zoom-in-first",
          { yPercent: 0, scale: 0.7 },
          { delay: 0.25, scale: 1.05, yPercent: -10, duration: 0.5 },
          "<",
        );

      /* 3.4 — advantages pills pin.
         pinSpacing:false is the source's: the surrounding sections already
         supply the scroll distance, so the pin must not add its own. */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".advantages_section",
            start: "top top",
            end: "+=225%",
            pin: true,
            pinSpacing: false,
            scrub: true,
          },
        })
        .to(".init-circle-section .circle_orbit_element", {
          opacity: 0,
          duration: 0.1,
          ease: "power2.out",
        });

      /* 3.5 — corner lines close into an X, then hand off to the spokes ---- */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".unified_lines_trigger",
            start: "top-=20% bottom",
            end: "bottom bottom-=10%",
            scrub: true,
          },
        })
        .to(".advantages_section", { opacity: 0, duration: 0.25 })
        .to(".slice-line-divider.main-2", { opacity: 0, duration: 0 }, "<")
        .fromTo(
          ".text-zoom-in-second",
          { yPercent: 0, scale: 0.5 },
          { scale: 1.05, yPercent: -10, duration: 1 },
          "<",
        )
        .from(".border_square", { opacity: 0, duration: 0.2 }, "<")
        .from(
          ".border_square.left",
          { delay: 0.2, xPercent: -100, duration: 1, ease: "power2.out" },
          "<",
        )
        .from(
          ".border_square.right",
          { xPercent: 100, duration: 1, ease: "power2.out" },
          "<",
        )
        .to(".init_lines_container", { opacity: 0, duration: 0 })
        .to(".init-circle-section", { opacity: 0, duration: 0.5 }, "<")
        .to(".slice-line-divider.main", { display: "flex", duration: 0 }, "<")
        .to(".init-circle-section", { display: "none", duration: 0 }, "<")
        .fromTo(
          ".center_circle",
          { opacity: 0 },
          { opacity: 1, duration: 0, immediateRender: false },
          "<",
        );

      /* 3.6 — navy mask grows: FIRST theme flip, light -> navy.
         Latched booleans so the class toggles fire once per crossing rather
         than every scroll tick. */
      let classSwitched = false;
      let logoClassSwitched = false;
      gsap.fromTo(
        ".circle_mask",
        { width: "0vw", height: "0vw" },
        {
          scrollTrigger: {
            trigger: ".circle_mask_zoom_trigger",
            start: "top-=30% bottom",
            end: "+=300%",
            scrub: true,
            onUpdate: (self) => {
              if (self.progress > 0.4 && !classSwitched) {
                classSwitched = true;
                body.classList.add("dark", "dark-nav");
              } else if (self.progress <= 0.4 && classSwitched) {
                classSwitched = false;
                body.classList.remove("dark", "dark-nav");
              }

              if (self.progress > 0.18 && !logoClassSwitched) {
                logoClassSwitched = true;
                body.classList.add("nav-logo-light");
              } else if (self.progress <= 0.18 && logoClassSwitched) {
                logoClassSwitched = false;
                body.classList.remove("nav-logo-light");
              }
            },
          },
          width: "175vw",
          height: "175vw",
          duration: 1,
          immediateRender: false,
        },
      );

      /* 3.7 — circle slides off to the left and the spokes become visible -- */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".zoom-left-trigger",
            start: "bottom bottom-=10%",
            end: "bottom 5%",
            scrub: true,
          },
        })
        .to(".circle-section .circle_orbit_element", {
          opacity: 0,
          duration: 0.25,
          ease: "power2.out",
        })
        .to(
          ".circle-section",
          { left: "-80vw", width: "100vw", height: "100vw", duration: 1 },
          "<",
        )
        .to(
          ".circle-section .slice-line-divider",
          { opacity: 1, duration: 0.5, ease: "power2.out" },
          "<",
        )
        .to(
          ".circle-section",
          {
            delay: 0.1,
            rotate: "15deg",
            immediateRender: false,
            duration: 1,
            ease: "linear",
          },
          "<",
        );

      /* 3.8 — light mask grows: SECOND theme flip, navy -> light.
         Unlatched on purpose here; the source re-evaluates every tick. */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".circle_mask_light_zoom_trigger",
            start: "top 55%",
            end: "+=150%",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const progress = self.progress;

              if (progress <= 0.55) body.classList.add("dark");
              else body.classList.remove("dark");

              if (progress >= 0.1) body.classList.remove("dark-nav");
              else body.classList.add("dark-nav");

              if (progress >= 0.27) body.classList.remove("nav-logo-light");
              else body.classList.add("nav-logo-light");
            },
          },
        })
        .fromTo(
          ".circle_mask_light",
          { width: "0vw", height: "0vw" },
          {
            width: "350vw",
            height: "350vw",
            duration: 1,
            immediateRender: false,
          },
        )
        .fromTo(
          ".circle-list-el-content, .slice-line-divider-id .text-weight-medium",
          { opacity: 0 },
          { opacity: 0.2, duration: 0 },
          "<",
        );

      /* 3.9 — pinned spoke rotation, with the per-service reveal wave ------ */
      const circleElements = gsap.utils.toArray<HTMLElement>(
        ".circle-list-el-content",
      );
      const textElements = gsap.utils.toArray<HTMLElement>(
        ".slice-line-divider-id .text-weight-medium",
      );
      const dotElements = textElements.map((el) =>
        el.parentElement?.querySelector<HTMLElement>(".line_corner_dot"),
      );

      /**
       * Each service's dot and copy ramp up, hold, then fall away as the
       * rotation carries it past the reading position. `elementProgress`
       * re-bases overall scroll progress onto each element's own slot.
       */
      const updateCircleElements = (progress: number) => {
        const total = circleElements.length;

        const updates = circleElements.map((_, index) => {
          const elementProgress = progress * total - index;
          let opacity: number, dotSize: number, dotLeft: number, dotBlur: number;

          if (elementProgress <= 0) {
            opacity = 0.2;
            dotSize = 8;
            dotLeft = 4;
            dotBlur = 2;
          } else if (elementProgress <= 0.3) {
            const f = elementProgress / 0.3;
            opacity = 0.2 + f * 0.8;
            dotSize = 8 + f * 12;
            dotLeft = 4 + f * 6;
            dotBlur = 2 + f * 2;
          } else if (elementProgress <= 0.9) {
            opacity = 1;
            dotSize = 20;
            dotLeft = 10;
            dotBlur = 4;
          } else if (elementProgress <= 1) {
            const f = (elementProgress - 0.9) / 0.1;
            opacity = 1 - f * 0.8;
            dotSize = 20 - f * 12;
            dotLeft = 10 - f * 6;
            dotBlur = 4 - f * 2;
          } else {
            opacity = 0.2;
            dotSize = 8;
            dotLeft = 4;
            dotBlur = 2;
          }

          return { opacity, dotSize, dotLeft, dotBlur };
        });

        gsap.set(circleElements, { opacity: (i: number) => updates[i].opacity });
        gsap.set(textElements, { opacity: (i: number) => updates[i].opacity });
        gsap.set(dotElements.filter(Boolean) as HTMLElement[], {
          width: (i: number) => updates[i].dotSize,
          height: (i: number) => updates[i].dotSize,
          left: (i: number) => -updates[i].dotLeft,
          filter: (i: number) => `blur(${updates[i].dotBlur}px)`,
        });
      };

      let lastProgress = -1;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".rotation_trigger",
            start: "top top",
            end: "+=650%",
            scrub: true,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            pin: true,
            onUpdate: (self) => {
              if (self.progress !== lastProgress) {
                updateCircleElements(self.progress);
                lastProgress = self.progress;
              }
            },
          },
        })
        .to(".circle-section", {
          rotate: "-170deg",
          immediateRender: false,
          ease: "linear",
          duration: 1,
        });

      /* 3.10 — circle drifts up and left to clear room for the carousel ---- */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".brand_carousel_trigger",
            start: "top bottom",
            end: "+=100%",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (self.progress <= 0.5) {
                const rectMask =
                  document.querySelector<HTMLElement>(".rect_mask");
                if (rectMask) rectMask.style.opacity = "0";
              }
            },
          },
        })
        .to(".circle-section", {
          top: "-65vw",
          left: "-42vw",
          rotate: "-170deg",
          duration: 1,
          ease: "linear",
          immediateRender: false,
        });

      /* 3.11 — pinned carousel: spokes sweep, boxes ride the spoke lines,
         THIRD theme flip back to navy. */
      const boxes = document.querySelectorAll<HTMLElement>(".line_box_container");
      const lastPositions = new Map<number, number>();

      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".brand_carousel_trigger",
            start: "top top",
            end: "+=350%",
            scrub: true,
            pin: true,
            onEnter: () => {
              gsap.set(".rect_mask", { opacity: 1 });
              gsap.set(".circle-list-el-content, .slice-line-divider-id", {
                visibility: "hidden",
              });
            },
            onLeaveBack: () => {
              gsap.set(".circle-list-el-content, .slice-line-divider-id", {
                visibility: "visible",
              });
            },
            onUpdate: (self) => {
              const progress = self.progress;

              if (progress >= 0.65) {
                body.classList.add("nav-logo-light", "dark-nav");
              } else {
                body.classList.remove("nav-logo-light", "dark-nav");
              }

              if (!circle) return;

              boxes.forEach((box, index) => {
                const line = document.querySelector(`[connect-box="${index}"]`);
                if (!line) return;

                // Where does this spoke's infinite line cross the box's
                // vertical centre? That x is where the box has to sit for the
                // line to appear to pass through it.
                const totalRotation =
                  (gsap.getProperty(".circle-section", "rotation") as number) +
                  (gsap.getProperty(
                    ".circle-list-container",
                    "rotation",
                  ) as number) +
                  (gsap.getProperty(line, "rotation") as number);
                const angleRad = totalRotation * (Math.PI / 180);

                const circleRect = circle.getBoundingClientRect();
                const originX = circleRect.left + circleRect.width / 2;
                const originY = circleRect.top + circleRect.height / 2;

                const boxRect = box.getBoundingClientRect();
                const boxY = boxRect.top + boxRect.height / 2;
                const deltaY = boxY - originY;

                let intersectionX: number;
                if (Math.abs(Math.cos(angleRad)) < 0.0001) {
                  intersectionX = originX;
                } else {
                  intersectionX =
                    originX + (deltaY * Math.cos(angleRad)) / Math.sin(angleRad);
                }

                intersectionX = Math.round(intersectionX);
                const newLeft = Math.round(
                  intersectionX - box.offsetWidth / 2,
                );

                // 4px deadzone — without it this writes a new `left` on every
                // tick and the boxes visibly jitter.
                const pixelTolerance = 4;
                const lastLeft = lastPositions.get(index);
                if (
                  lastLeft === undefined ||
                  Math.abs(newLeft - lastLeft) > pixelTolerance
                ) {
                  lastPositions.set(index, newLeft);

                  // Logos lead, testimonials follow, with a deliberate overlap.
                  const shouldShow =
                    index < 3 ? progress < 0.6 : progress >= 0.4;

                  gsap.set(box, {
                    left: newLeft,
                    opacity: shouldShow ? 1 : 0,
                    force3D: true,
                  });
                }
              });
            },
          },
        })
        .to(".circle-list-el-container", {
          rotation: `-=${AMOUNT_TO_ROTATE}`,
          immediateRender: false,
          ease: "none",
        })
        .to(
          ".rect_mask",
          {
            rotation: `-=${AMOUNT_TO_ROTATE}`,
            immediateRender: false,
            ease: "none",
            onStart: () => body.classList.add("dark"),
            onReverseComplete: () => body.classList.remove("dark"),
          },
          "<",
        )
        .fromTo(
          ".box_row_container",
          { opacity: 0 },
          { opacity: 1, duration: 0.05 },
          "<",
        )
        .to(
          ".mask_text_fade_in",
          { delay: 0.22, opacity: 0.8, duration: 0.25, ease: "power2.out" },
          "<",
        )
        .to(
          ".mask_text_fade_out",
          { opacity: 0, duration: 0.2, ease: "power2.out" },
          "<",
        )
        .to(".circle_mask_light, .rect_mask", {
          opacity: 0,
          duration: 0,
          immediateRender: false,
        });

      /* 3.12 — contact: circle re-centres, blue mask, FOURTH flip.

         The reference ships this section with display:none on the homepage, so
         the blue phase never actually runs there — the visible cadence is
         light -> navy -> light -> navy. Guarded rather than unconditional
         because a ScrollTrigger whose trigger selector matches nothing is
         silently dropped, which would leave the timeline to autoplay and slam
         the circle straight to its contact end-state. */
      if (!contactSection) return;

      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".contact_section",
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        })
        .fromTo(
          ".circle_mask_red",
          { width: "0vw", height: "0vw" },
          {
            width: "140vw",
            height: "140vw",
            duration: 1,
            immediateRender: false,
          },
        )
        .to(
          ".box_row_container",
          { xPercent: 80, yPercent: 400, opacity: 0, duration: 0.5 },
          "<",
        )
        .to(
          ".slice-line-divider-inner",
          { backgroundColor: "rgba(240, 231, 233, 0.16)" },
          "<",
        )
        .to(".circumference", { borderColor: "rgba(240, 231, 233, 0.16)" }, "<")
        .to(".navbar", { borderColor: "rgba(240, 231, 233, 0.16)" }, "<")
        .to(
          ".circle-section",
          {
            left: 0,
            top: "auto",
            width: "45vw",
            height: "45vw",
            immediateRender: false,
            duration: 1,
            onStart: () => {
              borderContainer?.classList.add("secondary");
              contactSection?.classList.add("active");
            },
            onReverseComplete: () => {
              borderContainer?.classList.remove("secondary");
              contactSection?.classList.remove("active");
            },
          },
          "<",
        )
        .to(
          ".circle-list-container",
          {
            rotate: `-=${AMOUNT_TO_ROTATE * 0.68}`,
            immediateRender: false,
            duration: 1,
            ease: "power2.in",
          },
          "<",
        )
        .to(
          ".circle-section .circle_orbit_element",
          { opacity: 1, duration: 1, ease: "power2.in", immediateRender: false },
          "<",
        )
        .to(
          ".slice-line-divider:not(.main)",
          { opacity: 0, duration: 1, immediateRender: false },
          "<",
        )
        .to(
          ".circle_orbit_element, .center_circle",
          { backgroundColor: "#fff", duration: 1 },
          "<",
        );
    });

    // Outside the context so the early return in the 3.12 guard above can't
    // skip it — pinned triggers need a refresh once everything is registered.
    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.removeEventListener("refreshInit", setSliceLineWidth);
      disposeMobile?.();
      ctx.revert();
      body.classList.remove("dark", "dark-nav", "nav-logo-light", "red");
    };
  }, []);
}
