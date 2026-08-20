import Link from "next/link";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { listPublishedPages, normalisePath } from "@/lib/pages";

// New articles appear without a redeploy — same reasoning as the test route.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Insights | Exchange Four Agency",
  description:
    "Strategy, AI intelligence and growth marketing writing from the Exchange Four team.",
};

function formatDate(value: string | null) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default async function BlogIndex() {
  const pages = await listPublishedPages();

  // `path` is the authoritative route. A row without one cannot be linked, so
  // it is dropped rather than rendered as a dead entry.
  const articles = pages
    .map((page) => ({ page, href: page.path ? normalisePath(page.path) : null }))
    .filter((entry): entry is { page: typeof entry.page; href: string } => Boolean(entry.href));

  return (
    <>
      <section className="px-8 py-24 lg:px-16 lg:py-32">
        <div className="mx-auto w-full max-w-[80rem]">
          <p className="mb-4 text-[0.75rem] tracking-[0.16em] uppercase text-accent">
            Insights
          </p>
          <h1 className="heading-style-h2 max-w-[42.75rem]">
            Writing on strategy, AI and measurable growth.
          </h1>

          {articles.length === 0 ? (
            <p className="mt-10 max-w-[34rem] text-[1rem] leading-[1.5] text-text-muted">
              No published articles yet. New pieces appear here automatically as
              soon as they are published — this page reads live from the content
              store and needs no redeploy.
            </p>
          ) : (
            <ul className="mt-14 border-t border-line/30">
              {articles.map(({ page, href }) => {
                const date = formatDate(page.last_published ?? page.created_at);
                return (
                  <li key={href} className="border-b border-line/30">
                    <Link
                      href={href}
                      className="group flex flex-col gap-2 py-7 transition-opacity hover:opacity-70 md:flex-row md:items-baseline md:justify-between md:gap-10"
                    >
                      <span className="max-w-[46rem]">
                        <span className="block font-[family-name:var(--font-heading)] text-[1.5rem] leading-[1.15] font-medium md:text-[1.75rem]">
                          {page.title ?? href}
                        </span>
                        {page.target_keyword && (
                          <span className="mt-2 block text-[0.8125rem] tracking-[0.08em] uppercase text-text-muted">
                            {page.target_keyword}
                          </span>
                        )}
                      </span>
                      {date && (
                        <span className="shrink-0 text-[0.875rem] text-text-muted">
                          {date}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
}
