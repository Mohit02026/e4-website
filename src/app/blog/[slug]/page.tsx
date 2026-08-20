import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { getPublishedPageByPath } from "@/lib/pages";

// Articles published after the last deploy still resolve — no rebuild needed.
export const dynamic = "force-dynamic";

export async function generateMetadata(
  { params }: PageProps<"/blog/[slug]">,
): Promise<Metadata> {
  const { slug } = await params;
  const path = `/blog/${slug}`;
  const page = await getPublishedPageByPath(path);
  if (!page) return { title: "Not found | Exchange Four Agency" };

  const title = page.title ?? slug;

  /* Canonical comes from `path` (the authoritative column) plus metadataBase,
     never from the stored `url`. A host baked into stored data does not survive
     a domain change — that is what previously pointed every article's canonical
     at a 404. */
  const canonicalPath = page.path ?? path;

  return {
    title: `${title} | Exchange Four Agency`,
    description: page.target_keyword ?? undefined,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      type: "article",
      url: canonicalPath,
      images: page.featured_image_url ? [page.featured_image_url] : undefined,
    },
  };
}

function formatDate(value: string | null) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/**
 * Wraps tables so they scroll inside their own box. body is `overflow-x: clip`
 * site-wide, so a wide table would otherwise just be cut off with no way to
 * reach the rest of it. Safe as a string transform because this HTML is our own
 * pipeline's output and article tables are never nested.
 */
function wrapTables(html: string) {
  return html
    .replace(/<table/gi, '<div class="table-scroll"><table')
    .replace(/<\/table>/gi, "</table></div>");
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const page = await getPublishedPageByPath(`/blog/${slug}`);

  if (!page) notFound();

  const date = formatDate(page.last_published ?? page.created_at);

  return (
    <>
      <article className="px-8 py-24 lg:px-16 lg:py-32">
        <div className="mx-auto w-full max-w-[46rem]">
          <Link
            href="/blog"
            className="text-[0.75rem] tracking-[0.16em] uppercase text-accent transition-opacity hover:opacity-70"
          >
            ← Insights
          </Link>

          <header className="mt-8">
            <h1 className="heading-style-h2">{page.title ?? slug}</h1>
            {(date || page.target_keyword) && (
              <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.875rem] text-text-muted">
                {date && <span>{date}</span>}
                {date && page.target_keyword && (
                  <span aria-hidden="true" className="text-line">
                    ·
                  </span>
                )}
                {page.target_keyword && (
                  <span className="tracking-[0.08em] uppercase text-[0.8125rem]">
                    {page.target_keyword}
                  </span>
                )}
              </p>
            )}
          </header>

          {page.featured_image_url && (
            /* Deliberately a plain <img>: these URLs come from the content
               pipeline at runtime, so they are not in next.config's remote
               image allowlist and next/image would reject them. */
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={page.featured_image_url}
              alt=""
              className="mt-10 block h-auto w-full"
              loading="eager"
            />
          )}

          <div className="mt-12 h-px w-full bg-line/30" />

          {page.body_html ? (
            <div
              className="article-body mt-12"
              // Trusted first-party pipeline output, not user input.
              dangerouslySetInnerHTML={{ __html: wrapTables(page.body_html) }}
            />
          ) : page.body_markdown ? (
            // No rendered HTML for this row. Rather than ship a markdown
            // dependency, show the source readably — visible enough that a gap
            // in the pipeline gets noticed rather than silently rendering blank.
            <div className="article-body mt-12 whitespace-pre-wrap">
              {page.body_markdown}
            </div>
          ) : (
            <p className="mt-12 text-text-muted">
              This article has no body content yet.
            </p>
          )}
        </div>
      </article>
      <Footer />
    </>
  );
}
