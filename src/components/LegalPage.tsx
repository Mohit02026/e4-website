import type { ReactNode } from "react";
import Footer from "@/components/Footer";

/**
 * Shared shell for the /legals/* pages.
 *
 * Reuses `.article-body` rather than defining new typography: those rules are
 * element selectors, so plain h2/p/ul markup inside picks them up and legal
 * copy renders identically to article copy. One place to change prose styling.
 */
export default function LegalPage({
  title,
  lastUpdated,
  children,
}: {
  title: string;
  lastUpdated: string;
  children: ReactNode;
}) {
  return (
    <>
      <article className="px-8 py-24 lg:px-16 lg:py-32">
        <div className="mx-auto w-full max-w-[46rem]">
          <header>
            <h1 className="heading-style-h2">{title}</h1>
            <p className="mt-5 text-[0.875rem] text-text-muted">
              Last updated {lastUpdated}
            </p>
          </header>

          <div className="mt-12 h-px w-full bg-line/30" />

          <div className="article-body mt-12">{children}</div>
        </div>
      </article>
      <Footer />
    </>
  );
}
