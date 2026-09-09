import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { getPublishedPageByPath } from "@/lib/pages";
import {
  excerptFromMarkdown,
  renderArticleHtml,
  renderArticleMarkdown,
} from "@/lib/markdown";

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

  /* `meta_title` drives the <title> tag only — the <h1> below keeps reading
     `title`, because the two have different jobs: a heading can run long, a
     search result is cut off around 60 characters. Falls back to `title` so an
     article without one (which is all of them until the column is backfilled)
     never renders an empty <title>.

     No " | Exchange Four Agency" suffix here, unlike every other route on the
     site. That is the content pipeline's decision: appending 23 characters to a
     60-character budget left too little for an article headline, and they own
     this copy. It means the whole 60 belongs to whatever they write — and that
     the length of a blog <title> is now entirely their side's to control, since
     nothing here pads it. */
  const metaTitle = page.meta_title?.trim() || title;

  /* Canonical comes from `path` (the authoritative column) plus metadataBase,
     never from the stored `url`. A host baked into stored data does not survive
     a domain change — that is what previously pointed every article's canonical
     at a 404. */
  const canonicalPath = page.path ?? path;

  /* This was `page.target_keyword`, which put a bare search phrase where the
     summary goes — on the search result and on every shared link. The pipeline
     has no description column yet, so until it does we take the article's own
     opening lines, which is what a description is meant to be. */
  const description =
    page.meta_description?.trim() ||
    (page.body_markdown ? excerptFromMarkdown(page.body_markdown) : null) ||
    undefined;

  return {
    title: metaTitle,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      /* Social cards are not truncated the way search results are, so these
         keep the full editorial title rather than the shortened search one. */
      title,
      description,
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

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const page = await getPublishedPageByPath(`/blog/${slug}`);

  if (!page) notFound();

  const date = formatDate(page.last_published ?? page.created_at);

  /* Markdown first. `body_html` is the same article passed through the
     pipeline's own converter, which drops tables and horizontal rules and
     flattens lists — see lib/markdown for detail. It stays as a fallback so a
     row without markdown still renders. */
  const bodyHtml = page.body_markdown
    ? await renderArticleMarkdown(page.body_markdown)
    : page.body_html
      ? renderArticleHtml(page.body_html)
      : null;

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

          {bodyHtml ? (
            <div
              className="article-body mt-12"
              // Trusted first-party pipeline output, not user input.
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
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
