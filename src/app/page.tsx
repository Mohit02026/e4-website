import Footer from "@/components/Footer";
import CircleOverlay from "@/components/circle/CircleOverlay";
import HomeSections from "@/components/home/HomeSections";
import HomeAnimation from "@/components/home/HomeAnimation";

export default function Home() {
  return (
    <>
      {/* One wrapper around every pinned section, and it matters.
          ScrollTrigger's `pin: true` moves each pinned element into a
          generated `.pin-spacer`, so the DOM parent React recorded is no
          longer the real one. React detaches a deleted subtree's top-level
          host nodes *before* running effect cleanups, so ctx.revert() could
          never unwrap them in time — navigating away from the homepage threw
          "NotFoundError: Failed to execute 'removeChild'" and unmounted the
          whole app, which is why every page appeared blank until a manual
          reload. With the sections nested one level deeper, React only ever
          removes this div — whose parent really is <main> — and the
          pin-spacers go with it as descendants.
          Verified: /about -> /services never crashed, because those pages
          have no pins. */}
      <div className="contents">
        <HomeSections />
      </div>
      <Footer />
      {/* fixed overlay, rendered last like the reference does */}
      <CircleOverlay />
      <HomeAnimation />
    </>
  );
}
