"use client";

import type { getGsap } from "@/lib/gsap";

/**
 * The homepage scroll sequence for ≤991px, ported from the reference's
 * main-mobile.js.
 *
 * The reference ships a *separate* script for mobile rather than scaling the
 * desktop one down, and the values genuinely differ — the circle grows to 105vw
 * instead of 45vw, the masks are sized in vh not vw, the reveal wave uses a
 * different envelope, and the brand carousel drops the trigonometry entirely in
 * favour of fading the spokes out. So this is a port, not a media query.
 *
 * Same DOM and same trigger elements as the desktop path; only the numbers and a
 * few of the steps change.
 */

type Gsap = ReturnType<typeof getGsap>["gsap"];
type ScrollTriggerType = ReturnType<typeof getGsap>["ScrollTrigger"];

export function buildMobileTimelines(gsap: Gsap, ScrollTrigger: ScrollTriggerType) {
  const body = document.body;
  const circleSection = document.querySelector(".circle-section");
  const borderContainer = document.querySelector(".page_border_container");
  const contactSection = document.querySelector(".section_contact_form");

  // Spoke copy and numbers start hidden on mobile and are revealed by the wave.
  gsap.set(".circle-list-el-content, .slice-line-divider-id", { opacity: 0 });

  /* hero wordmark shrink ------------------------------------------------- */
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".hero_section",
        start: "top top",
        end: "bottom 60%",
        scrub: true,
      },
    })
    .to(".hero_title", { paddingTop: "0rem", fontSize: "2.5rem", top: 0 })
    .to(".hero_title_heading", { height: "1.5vw" }, "<");

  /* rings un-rotate ------------------------------------------------------ */
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".hero_section",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    })
    .to(".circle-section-container", { rotate: 0, ease: "power2.out" })
    .to(".circle-section, .init-circle-section", { left: "0vw", ease: "power2.out" }, "<");

  /* rings converge — 105vw on mobile, vs 45vw on desktop ----------------- */
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".intersection_triggger",
        start: "top-=5% bottom",
        end: "+=160%",
        scrub: true,
      },
    })
    .to(".circle-section, .init-circle-section", {
      width: "105vw",
      height: "105vw",
      top: "0vw",
      rotate: "45deg",
      duration: 2,
      ease: "power2.out",
    })
    .to(".init-circle-section", { left: "-2.5vw", duration: 1 }, "<")
    .fromTo(
      ".text-zoom-in-first",
      { yPercent: 10, opacity: 0.2 },
      { delay: 0.25, opacity: 1, yPercent: 0, duration: 0.5 },
      "<",
    );

  /* corner lines close into an X ----------------------------------------- */
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".unified_lines_trigger",
        start: "top 75%",
        end: "+=100%",
        scrub: true,
      },
    })
    .to(".advantages_section", { opacity: 0, duration: 0.25 })
    .to(".slice-line-divider.main-2", { opacity: 0, duration: 0 }, "<")
    .to(".init-circle-section", { opacity: 0, duration: 0.2 }, "<")
    .fromTo(".text-zoom-in-second", { yPercent: 0, scale: 1 }, { yPercent: -10, duration: 1 }, "<")
    .from(".border_square", { opacity: 0, duration: 0.2 }, "<")
    .from(".border_square.left", { delay: 0.2, xPercent: -100, duration: 1, ease: "power2.out" }, "<")
    .from(".border_square.right", { xPercent: 100, duration: 1, ease: "power2.out" }, "<")
    .to(".init_lines_container", { opacity: 0, duration: 0 })
    .to(".slice-line-divider.main", { display: "flex", duration: 0 }, "<")
    .to(".init-circle-section", { display: "none", duration: 0 }, "<")
    .to(".main-2", { opacity: 1, duration: 0.25 }, "<")
    .fromTo(".center_circle", { opacity: 0 }, { opacity: 1, duration: 0, immediateRender: false }, "<")
    .fromTo(
      ".circle-section",
      { width: "105vw", height: "105vw" },
      { width: "95vw", height: "95vw", duration: 1 },
      "<",
    )
    .to(".main-2 .slice-line-divider-inner", { duration: 1, opacity: 0 }, "<");

  /* navy mask — sized in vh here, and the thresholds differ from desktop -- */
  let classSwitched = false;
  let logoClassSwitched = false;
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".circle_mask_zoom_trigger",
        start: "top bottom+=5%",
        end: "+=300%",
        scrub: true,
        onUpdate: (self) => {
          if (self.progress > 0.48 && !classSwitched) {
            classSwitched = true;
            body.classList.add("dark", "dark-nav");
          } else if (self.progress <= 0.48 && classSwitched) {
            classSwitched = false;
            body.classList.remove("dark", "dark-nav");
          }
          if (self.progress > 0.425 && !logoClassSwitched) {
            logoClassSwitched = true;
            body.classList.add("nav-logo-light");
          } else if (self.progress <= 0.425 && logoClassSwitched) {
            logoClassSwitched = false;
            body.classList.remove("nav-logo-light");
          }
        },
      },
    })
    .to(".main-2 .slice-line-divider-inner", { opacity: 0.6, duration: 0.25 }, "<")
    .fromTo(
      ".circle_mask",
      { width: "0vw", height: "0vw" },
      { width: "125vh", height: "125vh", duration: 0.2, immediateRender: false },
      "<",
    )
    .to(".circumference", { opacity: 0.6, duration: 0.25 }, "<");

  /* circle swings left and the spokes appear ------------------------------ */
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".zoom-left-trigger",
        start: "bottom bottom",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true,
        onLeaveBack: () => body.classList.remove("dark"),
        onEnterBack: () => body.classList.add("dark"),
        onUpdate: (self) => {
          if (self.progress > 0.9) body.classList.add("dark");
          else if (self.progress <= 0.1) body.classList.remove("dark");
        },
      },
    })
    .to(".circle-section .circle_orbit_element", { opacity: 0, duration: 0.25, ease: "power2.out" })
    .to(
      ".circle-section :not(.main-2) .slice-line-divider",
      { opacity: 0.6, duration: 0.5, ease: "power2.out" },
      "<",
    )
    .fromTo(
      ".circle-section",
      { left: "0vw", width: "95vw", height: "95vw", rotate: "45deg" },
      {
        delay: 1,
        left: "-110vw",
        width: "150vw",
        height: "150vw",
        rotate: "35deg",
        duration: 2,
        immediateRender: false,
      },
    )
    .from(".circle-list-el-content", { opacity: 0, duration: 1, immediateRender: false }, "<");

  /* light mask — 400vw on mobile ---------------------------------------- */
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".circle_mask_light_zoom_trigger",
        start: "top 55%",
        end: "+=150%",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (p <= 0.68) body.classList.add("dark");
          else body.classList.remove("dark");
          if (p >= 0.32) body.classList.remove("dark-nav");
          else body.classList.add("dark-nav");
          if (p >= 0.45) body.classList.remove("nav-logo-light");
          else body.classList.add("nav-logo-light");
        },
      },
    })
    .fromTo(
      ".circle_mask_light",
      { width: "0vw", height: "0vw" },
      { width: "400vw", height: "400vw", duration: 1, immediateRender: false },
    )
    .to(".slice-line-divider, .circumference", { opacity: 1, duration: 0.8, ease: "power2.out" }, "<")
    .fromTo(
      ".circle-list-el-content, .slice-line-divider-id .text-weight-medium",
      { opacity: 0 },
      { opacity: 0.2, duration: 0, immediateRender: false },
      "<",
    )
    .to(".slice-line-divider-id", { delay: 0.5, opacity: 1, duration: 0.2 }, "<");

  /* pinned spoke rotation, with the mobile reveal wave ------------------- */
  const circleElements = gsap.utils.toArray<HTMLElement>(".circle-list-el-content");
  const textElements = gsap.utils.toArray<HTMLElement>(
    ".slice-line-divider-id .text-weight-medium",
  );
  const dotElements = textElements.map((el) =>
    el.parentElement?.querySelector<HTMLElement>(".line_corner_dot"),
  );

  /**
   * Mobile envelope differs from desktop: it fades fully to 0 rather than
   * resting at 0.2, and holds full opacity across a much wider band
   * (1.5 vs 0.9) so only one or two items are legible at a time on a narrow
   * screen. Dots are half the desktop size.
   *
   * Driven off gsap.ticker with a dirty flag instead of writing on every
   * scroll event — on iOS the scroll handler fires far more often than frames.
   */
  let latestProgress = 0;
  let needsUpdate = false;

  const updateElements = () => {
    if (!needsUpdate) return;
    const total = circleElements.length;

    circleElements.forEach((circle, index) => {
      const eP = latestProgress * total - index;
      const FADE_IN_START = -0.3, FADE_IN_END = 0.35;
      const FADE_OUT_START = 1.5, FADE_OUT_END = 2.2;

      let opacity: number, dotSize: number, dotLeft: number, dotBlur: number;
      if (eP <= FADE_IN_START) {
        opacity = 0; dotSize = 4; dotLeft = 2; dotBlur = 2;
      } else if (eP <= FADE_IN_END) {
        const f = (eP - FADE_IN_START) / (FADE_IN_END - FADE_IN_START);
        opacity = f; dotSize = 4 + f * 6; dotLeft = 2 + f * 3; dotBlur = 2 + f * 2;
      } else if (eP <= FADE_OUT_START) {
        opacity = 1; dotSize = 10; dotLeft = 5; dotBlur = 4;
      } else if (eP <= FADE_OUT_END) {
        const f = (eP - FADE_OUT_START) / (FADE_OUT_END - FADE_OUT_START);
        opacity = 1 - f; dotSize = 10 - f * 6; dotLeft = 5 - f * 3; dotBlur = 4 - f * 2;
      } else {
        opacity = 0; dotSize = 4; dotLeft = 2; dotBlur = 2;
      }

      const text = textElements[index];
      const dot = dotElements[index];
      circle.style.opacity = String(opacity);
      if (text) text.style.opacity = String(opacity);
      if (dot) {
        dot.style.width = `${dotSize}px`;
        dot.style.height = `${dotSize}px`;
        dot.style.transform = `translateX(${-dotLeft}px)`;
        dot.style.filter = `blur(${dotBlur}px)`;
      }
    });

    needsUpdate = false;
  };

  gsap.ticker.add(updateElements);

  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".rotation_trigger",
        start: "top top",
        end: "+=650%",
        scrub: true,
        invalidateOnRefresh: true,
        anticipatePin: 0.5,
        pin: true,
        onUpdate: (self) => {
          latestProgress = self.progress;
          needsUpdate = true;
        },
        onLeave: () => gsap.ticker.remove(updateElements),
        onEnterBack: () => gsap.ticker.add(updateElements),
      },
    })
    .to(".circle-section", {
      rotate: "-172deg",
      immediateRender: false,
      duration: 1,
      ease: "linear",
    });

  /* brand carousel — circle exits up-left ------------------------------- */
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".brand_carousel_trigger",
        start: "top bottom",
        end: "+=102%",
        scrub: true,
        invalidateOnRefresh: true,
      },
    })
    .to(".circle-list-el-content", { opacity: 0, immediateRender: false, duration: 0.2 })
    .to(
      ".circle-section",
      {
        top: "-75vw",
        left: "-65vw",
        rotate: "-190deg",
        duration: 0.8,
        ease: "power2.inOut",
        immediateRender: false,
      },
      "<",
    );

  /* brand carousel — no trigonometry on mobile. The boxes are a plain
     column (see circle.css ≤991), so the spokes simply fade away instead. */
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".brand_carousel_trigger",
        start: "top 70%",
        end: "+=150%",
        scrub: true,
        onUpdate: (self) => {
          if (self.progress >= 1) {
            body.classList.add("nav-logo-light", "dark-nav", "dark");
            gsap.set(".circle_mask_light", { opacity: 0 });
          } else {
            body.classList.remove("nav-logo-light", "dark-nav", "dark");
            gsap.set(".circle_mask_light", { opacity: 1 });
          }
        },
      },
    })
    .to(".circle-section", {
      rotation: "-378deg",
      immediateRender: false,
      duration: 2,
      ease: "power2.in",
    })
    .to(".circle-list-el-content", { opacity: 0, duration: 0.5, immediateRender: false }, "<")
    .to(".rect_mask", { delay: 1.2, opacity: 1, duration: 0 }, "<")
    .to(
      ".circle-list-container",
      {
        opacity: 0,
        duration: 0.8,
        onStart: () => circleSection?.classList.add("hide-pseudo-el"),
        onReverseComplete: () => circleSection?.classList.remove("hide-pseudo-el"),
      },
      "=-.5",
    );

  /* contact — guarded, as on desktop: a ScrollTrigger with no matching
     trigger is dropped and its timeline would autoplay. */
  if (contactSection) {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: ".contact_section",
          start: "top 80%",
          end: "top 3.4rem",
          scrub: true,
          onEnter: () => {
            circleSection?.classList.remove("hide-pseudo-el");
            body.classList.add("over_contact_section");
          },
          onLeaveBack: () => {
            circleSection?.classList.add("hide-pseudo-el");
            body.classList.remove("over_contact_section");
          },
        },
      })
      .fromTo(
        ".circle_mask_red",
        { width: "0vw", height: "0vw" },
        { width: "220vw", height: "220vw", duration: 1, immediateRender: false },
      )
      .to(".box_row_container", { opacity: 0, duration: 0.4 }, "<")
      .to(".slice-line-divider-inner", { backgroundColor: "rgba(240, 231, 233, 0.16)" }, "<")
      .to(".circumference", { borderColor: "rgba(240, 231, 233, 0.16)" }, "<")
      .to(".navbar", { borderColor: "rgba(240, 231, 233, 0.16)" }, "<")
      .to(".slice-line-divider", { opacity: 0.3, duration: 0 }, "<")
      .to(".slice-line-divider-id", { opacity: 0, duration: 0 }, "<")
      .to(
        ".circle-section",
        {
          top: "auto",
          bottom: "0vw",
          left: "auto",
          right: "auto",
          rotate: "+=18deg",
          immediateRender: false,
          duration: 1,
          onStart: () => {
            borderContainer?.classList.add("secondary");
            contactSection.classList.add("active");
          },
          onReverseComplete: () => {
            borderContainer?.classList.remove("secondary");
            contactSection.classList.remove("active");
          },
        },
        "<",
      )
      .to(".circle-list-container", { opacity: 1, duration: 0.1 }, "<")
      .to(
        ".circle-section .circle_orbit_element",
        { opacity: 1, duration: 1, ease: "power2.in", immediateRender: false },
        "<",
      )
      .to(
        ".slice-line-divider:not(.main, .main-2)",
        { opacity: 0, duration: 1, immediateRender: false },
        "<",
      )
      .to(".circle_orbit_element, .center_circle", { backgroundColor: "#fff", duration: 1 }, "<");
  }

  ScrollTrigger.refresh();

  // gsap.context() does not track ticker callbacks, so this has to come back out
  // by hand or the wave keeps running after unmount.
  return () => gsap.ticker.remove(updateElements);
}
