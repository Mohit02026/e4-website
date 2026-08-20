import Footer from "@/components/Footer";
import CircleOverlay from "@/components/circle/CircleOverlay";
import HomeSections from "@/components/home/HomeSections";
import HomeAnimation from "@/components/home/HomeAnimation";

export default function Home() {
  return (
    <>
      <HomeSections />
      <Footer />
      {/* fixed overlay, rendered last like the reference does */}
      <CircleOverlay />
      <HomeAnimation />
    </>
  );
}
