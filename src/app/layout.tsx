import type { Metadata } from "next";
import { Barlow_Condensed, Lato } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import TopBar from "@/components/TopBar";
import { ALLOW_INDEXING, SITE_URL } from "@/lib/site";
import SmoothScroll from "@/components/SmoothScroll";
import PageBorder from "@/components/PageBorder";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const lato = Lato({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Layout-level default, so the homepage is covered; each inner page overrides
  // it with its own path. Resolved against metadataBase, this makes every host
  // that serves the app — Railway preview included — canonicalise to the www
  // origin rather than competing with it for the same content.
  alternates: { canonical: "/" },
  title: "Exchange Four Agency | Home",
  description: "Your on-demand revenue engine. Proven strategy, AI intelligence, and accountable execution.",
  icons: {
    icon: "/favicon.png",
  },
  // Opt-in indexing. Preview deployments stay noindex so they can never compete
  // with (or be mistaken for) the live domain; the production deployment sets
  // ALLOW_INDEXING=true. See src/lib/site.ts for why the default is the safe one.
  robots: ALLOW_INDEXING
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${lato.variable} antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-bg text-text">
        <SmoothScroll />
        <Navbar />
        <TopBar />
        <main className="main-wrapper relative flex-1">{children}</main>
        <PageBorder />
      </body>
    </html>
  );
}
