import { getSupabase } from "@/lib/supabase";
import { SITE_ID } from "@/lib/site";

/**
 * Read access to the `pages` table — published SEO content written by the
 * separate Python service.
 *
 * `path` is the single source of truth for routing (e.g. "/blog/some-slug").
 * `url` is denormalised display data only: it has a host baked into it, and a
 * stored host does not survive a domain change — which is exactly what caused
 * canonical tags to point at 404s before this column existed. Nothing in here
 * routes, links, or canonicalises off `url`.
 *
 * RLS already restricts the anon key to published rows, but every query filters
 * on status explicitly anyway: it documents intent at the call site and keeps
 * the app correct if the policy is ever loosened.
 *
 * Reads go through `pages_exchangefour`, a per-tenant view holding only this
 * site's published rows — not the shared `pages` table underneath it. The table
 * is shared with at least one other website, and reading it unfiltered is what
 * put eight of another company's articles onto exchangefour.com URLs that 404,
 * in the blog index and the sitemap, where Google crawled them.
 *
 * The `site_id` filter stays anyway. It is redundant against this view by
 * construction, and that is the point: two independent guards, so neither one
 * being wrong on its own can leak another tenant.
 *
 * Reading `pages` directly is being revoked for this key. Once it is, a query
 * against the base table returns zero rows rather than another client's
 * content — an empty blog, which is loud and gets fixed, instead of a competitor's
 * articles under this brand, which nobody notices. Do not "fix" a future empty
 * result by pointing a query back at `pages`.
 */

export type PageRow = {
  /** Authoritative route, host-relative. Use this for links and canonicals. */
  path: string | null;
  /** Denormalised absolute URL. Display/debugging only — never for routing. */
  url: string | null;
  title: string | null;
  /**
   * Not exposed by `pages_exchangefour`, so this is always undefined in
   * practice — optional rather than `string | null` because claiming a column
   * the view cannot return is a type that lies. The article route still has a
   * fallback that reads it; that fallback is now unreachable, kept only because
   * it costs nothing and `body_markdown` is present on 46 of 46 rows.
   */
  body_html?: string | null;
  body_markdown: string | null;
  target_keyword: string | null;
  /**
   * The pipeline's own summary. Populated on all 45 published rows as of
   * 2026-09-22, so the article route's body-excerpt fallback is effectively
   * dead code — kept only for a row that somehow arrives without one.
   *
   * A target keyword is a search phrase, not a summary, and must never be used
   * for this: that is what previously put "fractional cmo cost" where the
   * description belongs.
   */
  meta_description?: string | null;
  /**
   * Search-result title, separate from `title` so the two can differ — a `<h1>`
   * can run long, a `<title>` gets truncated around 60 characters. Populated on
   * 40 of 45 published rows; the remaining five fall back to `title`.
   *
   * Deliberately absent from LIST_COLUMNS below. That was originally because
   * the column did not exist and PostgREST errors on an unknown one, which
   * would have taken the whole blog index down; it now exists, but the index
   * renders `title` and has no use for it. Same for the two below.
   */
  meta_title?: string | null;
  /**
   * JSON-LD written by the content pipeline, rendered verbatim by the article
   * route when present. Populated on 24 of 45 published rows as of 2026-09-22;
   * the rest fall back to the schema the article route derives itself.
   *
   * Typed loosely because nothing here can vouch for the shape: it is whatever
   * the pipeline wrote. `pipelineSchema` in the article route parses and
   * validates it before it reaches a `<script>` tag.
   */
  schema_json?: Record<string, unknown> | string | null;
  featured_image_url: string | null;
  status: string | null;
  last_published: string | null;
  /**
   * When the row's content last changed, as distinct from when it was
   * published. An automated pass edits `body_markdown` on already-published
   * articles to add internal links and stamps this; `last_published` stays put.
   *
   * This column used to be a bulk backfill and was deliberately ignored — five
   * rows once shared the stamp 2026-08-20T02:17:50. That is no longer true: as
   * of 2026-09-22 all 45 published rows carry a distinct value, and 22 of them
   * are later than their `last_published`. The sitemap reads it for that
   * reason; nothing user-facing does.
   */
  last_modified: string | null;
  created_at: string | null;
};

/**
 * Columns the index needs — no point pulling article bodies for a list of links.
 * `last_modified` is here for the sitemap, which shares this query.
 */
const LIST_COLUMNS =
  "path, url, title, target_keyword, featured_image_url, status, last_published, last_modified, created_at";

/** Leading slash, no trailing slash, so DB values and request paths compare equal. */
export function normalisePath(path: string): string {
  const withLeading = path.startsWith("/") ? path : `/${path}`;
  return withLeading.replace(/\/+$/, "") || "/";
}

export async function listPublishedPages(): Promise<PageRow[]> {
  const { data, error } = await getSupabase()
    .from("pages_exchangefour")
    .select(LIST_COLUMNS)
    .eq("site_id", SITE_ID)
    .eq("status", "published")
    // last_published is nullable; nulls sort last so rows without a date don't
    // jump to the top.
    .order("last_published", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false, nullsFirst: false });

  if (error) throw new Error(`Supabase listPublishedPages failed: ${error.message}`);
  return (data ?? []) as PageRow[];
}

/**
 * Exact lookup on the authoritative column.
 *
 * This replaces the previous approach of LIKE-matching `url`'s trailing segment
 * and then re-checking in JS. With `path` there is nothing to infer: one
 * equality filter, no wildcards to escape, and no way for the index's links and
 * this lookup to disagree.
 */
export async function getPublishedPageByPath(path: string): Promise<PageRow | null> {
  const target = normalisePath(path);
  if (target === "/") return null;

  const { data, error } = await getSupabase()
    .from("pages_exchangefour")
    .select("*")
    .eq("site_id", SITE_ID)
    .eq("status", "published")
    .eq("path", target)
    .limit(1);

  if (error) throw new Error(`Supabase getPublishedPageByPath failed: ${error.message}`);
  return ((data ?? []) as PageRow[])[0] ?? null;
}
