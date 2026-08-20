import Image from "next/image";
import { CAROUSEL_BOXES } from "@/lib/homeCircle";

/**
 * The homepage's scrolling content.
 *
 * The wrapper divs and `*_trigger` class names are not decorative — they are the
 * trigger elements the timelines in useHomeTimelines.ts attach to, and their
 * min-heights (in circle.css) are what set every scroll distance. Restructuring
 * this markup silently retimes the whole sequence.
 *
 * None of these sections contains any part of the circle graphic; that lives
 * once in CircleOverlay.
 */
export default function HomeSections() {
  return (
    <>
      {/* ---------------------------------------------------------------- hero */}
      <section className="hero_section">
        <div className="w-full px-8 lg:px-16">
          <div className="height-full">
            <div className="hero_content">
              {/* Intentionally empty. The reference ships a large gradient
                  wordmark SVG in here, but it is wrapped in an HTML comment and
                  never renders — the only visible logo is TopBar's eflogo.png.
                  The nodes stay because the hero timeline animates them. */}
              <div className="m_hero_title">
                <div className="hero_title">
                  <div className="hero_title_heading" />
                </div>
              </div>

              <div className="mx-auto w-full max-w-[80rem]">
                <div className="flex w-full flex-col justify-between gap-6 lg:flex-row">
                  <h1 className="text-[2.5rem] leading-[1.1] font-bold lg:text-[3.25rem]">
                    Revenue Strategy.
                    <br />
                    AI Intelligence.
                    <br />
                    Measurable Growth.
                  </h1>
                  <div className="pointer-events-auto flex w-full max-w-[16rem] flex-col gap-4">
                    <p className="text-[1rem] leading-[1.2] font-bold">
                      Your On-Demand Revenue Engine
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- advantages (pinned) */}
      <section className="section advantages_section">
        <div className="px-8 py-32 lg:px-16">
          <div className="mx-auto w-full max-w-[80rem]">
            <div className="flex flex-col justify-between gap-6 md:flex-row">
              {["Strategy", "AI", "Execution", "Scale"].map((word) => (
                <div key={word} className="adv_box">
                  {word}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------- ring intersection + corner lines */}
      <div className="intersection_triggger">
        <section className="section intersection_section">
          <div className="px-8 py-32 lg:px-16">
            <div className="mx-auto w-full max-w-[80rem]">
              <div className="text-zoom-in-first flex justify-center">
                <div className="w-full max-w-[42.75rem]">
                  <h2 className="heading-style-h2 text-center">
                    Power the Engine Behind Your Revenue.
                  </h2>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section text-zoom-in-second unified_lines_trigger">
          <div className="px-8 py-32 lg:px-16">
            <div className="mx-auto w-full max-w-[80rem]">
              <div className="mx-auto w-full max-w-[42.75rem]">
                <h2 className="heading-style-h2 text-center">
                  Proven Strategy. Accountable Results.
                </h2>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ------------------------------------- navy mask grows / model section */}
      <div className="circle_mask_zoom_trigger">
        <section className="section zoom-left-trigger">
          <div className="px-8 py-32 lg:px-16">
            <div className="mx-auto w-full max-w-[80rem]">
              <div className="flex w-full flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
                {/* authored light because it sits over the navy mask */}
                <div className="text-color-alternate relative flex w-full max-w-[32rem] flex-col gap-6 lg:gap-10">
                  <div>Our Model</div>
                  <h2 className="heading-style-h2 text_indent">
                    We build long-term partnerships with growth-focused businesses.
                  </h2>
                  <div>
                    <p className="w-full max-w-[20rem] text-[1rem] leading-[1.2]">
                      Plus we&rsquo;re a lot of fun to work with. That helps.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* position marker only — drives the light mask's start point */}
      <div className="circle_mask_light_zoom_trigger" />

      {/* ------------------------------------------- spoke rotation (pinned) */}
      <section className="section services_section rotation_trigger">
        <div className="px-8 py-32 lg:px-16">
          <div className="mx-auto w-full max-w-[80rem]">
            <div className="services_section_text text-[0.75rem]">services</div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------- brand carousel (pinned) */}
      <section className="section brand_carousel_trigger">
        <div className="px-8 py-32 lg:px-16">
          <div className="mx-auto w-full max-w-[80rem]">
            <div className="flex flex-col gap-0 lg:gap-20">
              <div className="pointer-events-none relative flex w-full max-w-full">
                {/* crossfades in as the carousel takes over */}
                <div className="text-color-secondary absolute hidden w-full max-w-full justify-between lg:flex">
                  <div className="mask_text_fade_in w-full max-w-[20rem]">
                    <p className="w-full max-w-[16rem] text-[1rem] leading-[1.2] font-bold">
                      Your On-Demand Marketing Engine.
                    </p>
                  </div>
                  <div className="relative w-full max-w-[42.75rem]">
                    <div>Reviews</div>
                    <h2 className="heading-style-h2 text_indent_sm">
                      Proven Results
                    </h2>
                  </div>
                </div>

                {/* crossfades out at the same moment */}
                <div className="mask_text_fade_out">
                  <div className="relative flex w-full max-w-[42.75rem] flex-col">
                    <div>Industries</div>
                    <h2 className="heading-style-h2 text_indent">
                      While we work across many industries, we&rsquo;ve developed
                      deep expertise in several high-growth verticals.
                    </h2>
                  </div>
                </div>
              </div>

              <div className="box_row_container">
                <div className="box_row_container_inner">
                  {CAROUSEL_BOXES.map((box, i) =>
                    box.kind === "logo" ? (
                      <div key={i} className="line_box_container right">
                        <div className="line_box_circle" />
                        <Image
                          src={box.logo}
                          alt={box.industry}
                          width={120}
                          height={26}
                          className="box_logo"
                        />
                        <div className="box_info_text text-[var(--e4-text-secondary-light)]">
                          {box.industry}
                        </div>
                      </div>
                    ) : (
                      <div key={i} className="line_box_container text_box">
                        <div className="line_box_circle" />
                        <div className="text-color-alternate text-[1.5rem] leading-[1.2] font-medium">
                          &ldquo;{box.quote}&rdquo;
                        </div>
                        <div className="text-[1rem] leading-[1.2] text-[var(--e4-text-secondary-light)]">
                          {box.name}
                          <br />
                          {box.role}
                          <br />
                          {box.company}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
