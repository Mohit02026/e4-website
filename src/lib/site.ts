/**
 * Site-level flags.
 *
 * Indexing is OPT-IN. Every Railway preview URL and every branch deploy stays
 * noindex unless ALLOW_INDEXING is explicitly "true", because the alternative
 * failure mode is severe: this app serves exchangefour.com's own content, so a
 * deployment that ships `Disallow: /` onto the live domain would deindex the
 * real site — days to cause, weeks to recover from.
 *
 * Read as a plain server env var (not NEXT_PUBLIC_) so the value is never
 * inlined into the client bundle.
 */
export const ALLOW_INDEXING = process.env.ALLOW_INDEXING === "true";

/** Canonical origin, used for metadataBase, sitemap URLs and canonical tags. */
export const SITE_URL = (
  process.env.SITE_URL ?? "https://www.exchangefour.com"
).replace(/\/+$/, "");

/**
 * Which tenant's rows in the shared `pages` table belong to this site.
 *
 * The table is not ours alone — a second site's rows arrived on 2026-09-23, and
 * RLS does not separate them: the anon key can read every published row
 * whatever its `site_id`. Every query against `pages` must therefore filter on
 * this, or it serves another company's articles on exchangefour.com URLs. That
 * is not hypothetical; it happened, and Google crawled the result.
 *
 * Deliberately a constant and not an env var. A missing or mistyped env var
 * would change which tenant this site publishes and fail silently — the pages
 * render perfectly, they are just somebody else's. A literal here is one edit,
 * and it shows up in a diff where a person has to approve it.
 *
 * Filter on this rather than on the shape of `path`. Today every one of our
 * rows happens to sit under `/blog/` and every foreign row at the bare root, so
 * a prefix check would pass — but that is a coincidence of the current data,
 * not the rule, and it breaks the moment another tenant publishes a `/blog/`
 * path or we publish something outside it.
 */
export const SITE_ID = 1;

/**
 * GA4 measurement ID. Analytics is opt-in per environment for the same reason
 * indexing is: without this gate, every local run and preview deploy would
 * report into the production property and corrupt the numbers.
 *
 * NEXT_PUBLIC_ because gtag.js runs in the browser.
 */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID;
