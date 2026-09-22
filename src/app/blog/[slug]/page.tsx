import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { authorSchema } from "@/lib/author";
import { getPublishedPageByPath } from "@/lib/pages";
import { SITE_URL } from "@/lib/site";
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
     search result is cut off around 60 characters. Falls back to `title` so the
     five of 45 published rows without one never render an empty <title>.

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
     summary goes — on the search result and on every shared link. `meta_description`
     is populated on all 45 published rows, so the body-excerpt branch below is
     effectively dead; it stays as insurance for a row that arrives without one. */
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

/** Schema.org wants ISO 8601. Returns null rather than an "Invalid Date". */
function isoDate(value: string | null) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Consumed off-page, so every URL has to be absolute. */
function absolute(url: string | null) {
  if (!url) return null;
  return /^https?:\/\//i.test(url) ? url : new URL(url, SITE_URL).toString();
}

/** Latest of several stamps, ignoring nulls and unparseable values. */
function latestIso(...stamps: (string | null)[]) {
  const times = stamps
    .map((s) => (s ? new Date(s) : null))
    .filter((d): d is Date => d !== null && !Number.isNaN(d.getTime()))
    .map((d) => d.getTime());
  return times.length ? new Date(Math.max(...times)).toISOString() : null;
}

/**
 * The content pipeline's own JSON-LD, when it supplies any.
 *
 * Live: the pipeline writes `pages.schema_json` on 24 of 45 published rows as of
 * 2026-09-22, and those articles render its JSON rather than the schema derived
 * below. The remaining rows fall through. Written before the column had a single
 * value, precisely so it would start working without a deploy on this side.
 *
 * Returned parsed, never passed through as raw text. The value ends up inside a
 * `<script>` tag, and a malformed one would emit broken structured data on every
 * article — which is worse than emitting none, because Google trusts a valid
 * absence and penalises an invalid presence. Anything that is not an object
 * carrying both `@context` and `@type` is rejected in favour of the locally
 * derived schema below.
 *
 * Note the tradeoff being accepted: a blob written once at publish time cannot
 * track a later edit, so if a title is changed afterwards its `headline` will
 * contradict the visible `<h1>`. The locally derived version cannot drift that
 * way because it is rebuilt from the row on every request.
 */
function pipelineSchema(value: unknown): Record<string, unknown> | null {
  if (!value) return null;

  // jsonb arrives already parsed; a text column arrives as a string.
  let parsed: unknown = value;
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      return null;
    }
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
  const obj = parsed as Record<string, unknown>;
  return obj["@context"] && obj["@type"] ? obj : null;
}

/**
 * `BlogPosting` structured data, derived entirely from the row.
 *
 * Built per request rather than baked in, because articles are published daily
 * by an automated pipeline — anything hardcoded here would be wrong by the next
 * morning. Every field degrades to omitted rather than guessed: a missing image
 * or date drops the property instead of emitting a placeholder, since invalid
 * structured data is worse than absent structured data.
 *
 * `author` is a named `Person`, not the organisation. A real, verifiable byline
 * is a stronger authorship signal than a company name, and the byline is
 * already stated in the body of every article — see lib/author.
 */
function articleSchema(page: {
  title: string | null;
  path: string | null;
  featured_image_url: string | null;
  created_at: string | null;
  last_published: string | null;
  last_modified: string | null;
}, slug: string, description: string | null) {
  const url = absolute(page.path ?? `/blog/${slug}`);
  const image = absolute(page.featured_image_url);
  const published = isoDate(page.created_at);

  /* The later of publication and last content edit — the same rule the sitemap
     applies to <lastmod>. This used to read `last_published` alone, which meant
     the sitemap reported an edit while the JSON-LD on that very URL denied it:
     nine articles disagreed with themselves that way. An automated pass edits
     `body_markdown` on published articles and stamps `last_modified`, so a page
     really can change long after it was published. */
  const modified = latestIso(page.last_published, page.last_modified) ?? published;

  return {
    "@context": "https://schema.org",
    /* `BlogPosting` rather than `Article` — a valid subtype of it, and the
       accurate one for /blog. No difference in how Google treats them. */
    "@type": "BlogPosting",
    /* Google truncates headline around 110 characters. Left intact rather than
       cut, so a long one is visibly a content problem instead of a silent one. */
    headline: page.title ?? slug,
    ...(description ? { description } : {}),
    ...(url ? { url, mainEntityOfPage: { "@type": "WebPage", "@id": url } } : {}),
    ...(image ? { image: [image] } : {}),
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    author: authorSchema(),
    publisher: {
      "@type": "Organization",
      name: "Exchange Four Agency",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/eflogo.png`, width: 784, height: 274 },
    },
  };
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const page = await getPublishedPageByPath(`/blog/${slug}`);

  if (!page) notFound();

  const date = formatDate(page.last_published ?? page.created_at);

  /* Same derivation as generateMetadata's description, so the schema and the
     meta tag describe the article identically. */
  const description =
    page.meta_description?.trim() ||
    (page.body_markdown ? excerptFromMarkdown(page.body_markdown) : null) ||
    null;

  /* The pipeline's own JSON-LD wins when it supplies a usable one, since it can
     say more than this route can see; ours is the fallback, not the loser. */
  const schema =
    pipelineSchema(page.schema_json) ?? articleSchema(page, slug, description);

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
      <script
        type="application/ld+json"
        // Serialised from a parsed object, never from stored text; `<` escaped
        // so no title, body copy or pipeline-supplied value can close the tag
        // early.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Footer />
    </>
  );
}
