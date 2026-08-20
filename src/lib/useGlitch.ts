"use client";

import { useEffect } from "react";
import { getGsap } from "@/lib/gsap";

/**
 * The reference site's line "glitch": a canvas of randomly-dropped 100px blocks
 * used as a mask-image, flickered on for a few frames at random intervals so
 * the hairlines and ring outlines momentarily break up.
 *
 * Desktop only, matching the source's own `innerWidth > 991` gate.
 */
export function useGlitch() {
  useEffect(() => {
    if (window.innerWidth <= 991) return;

    const elements = document.querySelectorAll<HTMLElement>(".glitch");
    if (!elements.length) return;

    const { gsap } = getGsap();

    function generateNoisePattern(density: number) {
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      const particleSize = 100;
      for (let y = 0; y < canvas.height; y += particleSize) {
        for (let x = 0; x < canvas.width; x += particleSize) {
          if (Math.random() > density) {
            ctx.fillStyle = "white";
            ctx.fillRect(x, y, particleSize, particleSize);
          }
        }
      }
      return canvas.toDataURL();
    }

    const timelines = Array.from(elements).map((el) => {
      const updateNoise = () => {
        const url = generateNoisePattern(gsap.utils.random(0.1, 0.35));
        if (!url) return;
        el.style.setProperty("mask-image", `url(${url})`);
        el.style.setProperty("-webkit-mask-image", `url(${url})`);
      };

      const clearMask = () => {
        el.style.setProperty("mask-image", "none");
        el.style.setProperty("-webkit-mask-image", "none");
      };

      return gsap
        .timeline({ repeat: -1 })
        .to({}, { delay: gsap.utils.random(1, 5), duration: gsap.utils.random(0.25, 0.5) })
        .call(updateNoise)
        .to({}, { duration: gsap.utils.random(0.05, 0.25) })
        .call(updateNoise)
        .to({}, { duration: gsap.utils.random(0.1, 0.2) })
        .call(clearMask);
    });

    return () => {
      timelines.forEach((tl) => tl.kill());
      elements.forEach((el) => {
        el.style.removeProperty("mask-image");
        el.style.removeProperty("-webkit-mask-image");
      });
    };
  }, []);
}
