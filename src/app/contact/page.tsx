import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import Footer from "@/components/Footer";
import ContactFormLazy from "@/components/ContactFormLazy";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact | Exchange Four Agency",
  description:
    "Tell us what you are trying to fix and we will come back with a straight answer. Talk to Exchange Four about strategy, paid ads, SEO and funnels.",
};

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="px-6 pb-16 pt-20 md:px-10 md:pb-20 md:pt-28">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal priority>
            <h1>
              Stop Guessing.
              <br />
              Start Scaling.
            </h1>
          </Reveal>
          <Reveal priority>
            <p className="mt-6 text-sm font-medium uppercase tracking-widest text-text-muted">
              Contact Us
            </p>
            <p className="mx-auto mt-2 max-w-md text-text-muted">
              Fill the form below and we&rsquo;ll respond promptly.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Form */}
      <section className="border-t border-line/20 px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-2">
          <Reveal priority>
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-text-muted">
              Send us a message now
            </p>
            <h2 className="max-w-md">
              Serious growth demands serious conversations.
            </h2>
            <p className="mt-6 max-w-sm text-text-muted">
              We start with a focused discovery session to assess what&rsquo;s
              working, what&rsquo;s broken, and what to build next.
            </p>
          </Reveal>
          <Reveal priority>
            <ContactFormLazy />
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  );
}
