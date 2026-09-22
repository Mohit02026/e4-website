import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { listPublishedPages, normalisePath, type PageRow } from "@/lib/pages";
import { CASE_STUDIES } from "@/content/case-studies";

// Newly published articles appear in the sitemap without a redeploy.
export const dynamic = "force-dynamic";

const STATIC_ROUTES = [
  "",
  "/about",
  "/services",
  "/contact",
  "/blog",
  "/case-studies",
  "/legals/terms-and-conditions",
  "/legals/privacy-policy",
  "/legals/cookie-policy",
];

function parseDate(stamp: string | null): Date | null {
  if (!stamp) return null;
  const date = new Date(stamp);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** When the article was published. Drives display order and the index's date. */
function publishedAt(page: PageRow): Date | null {
  return parseDate(page.last_published) ?? parseDate(page.created_at);
}

/**
 * What `<lastmod>` should say: the later of publication and last content edit.
 *
 * This used to be `last_published` alone, on the grounds that `last_modified`
 * was a bulk backfill that lied — five rows once shared a single stamp. That
 * has stopped being true. An automated pass now edits `body_markdown` on
 * already-published articles to add internal links and stamps `last_modified`
 * per row; all 45 published rows carry a distinct value and 22 are later than
 * their `last_published`. Reporting only the publish date told crawlers those
 * edits never happened, so none of them were a reason to re-crawl.
 *
 * Takes the maximum rather than preferring `last_modified`, because a row where
 * publication is the later of the two is a row whose content has not been
 * touched since — and going backwards would be a fresh lie in the other
 * direction.
 */
function lastModifiedAt(page: PageRow): Date | null {
  const candidates = [
    parseDate(page.last_published),
    parseDate(page.last_modified),
  ].filter((d): d is Date => d !== null);

  if (!candidates.length) return parseDate(page.created_at);
  return new Date(Math.max(...candidates.map((d) => d.getTime())));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let pages: PageRow[] = [];
  try {
    pages = await listPublishedPages();
  } catch (error) {
    // A content-store outage must not take the whole sitemap down — better to
    // serve the static routes than to return a 500 to a crawler.
    console.error("Sitemap: content store unavailable, serving static routes only", error);
  }

  const articleEntries: MetadataRoute.Sitemap = pages.flatMap((page) => {
    // Authoritative route from `path`; host comes from SITE_URL, never from the
    // stored `url`.
    if (!page.path) return [];
    const lastModified = lastModifiedAt(page);
    return [{
      url: `${SITE_URL}${normalisePath(page.path)}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }];
  });

  /* The index legitimately changes when an article is published, so it gets the
     newest article's date — `publishedAt`, deliberately not `lastModifiedAt`.
     The index lists titles and dates; an internal-link edit inside an article
     body does not alter it, so inheriting that edit's timestamp would claim a
     change this page did not have. */
  const newestArticle = pages
    .map(publishedAt)
    .filter((d): d is Date => d !== null)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    /* No `lastModified` on the hand-built pages. It used to be `new Date()`,
       which told every crawler that all eight had changed at the moment it
       asked — true on no request ever made. A date that is always "now" carries
       no information, and a source that reports it stops being trusted for the
       article URLs where the dates are real. We do not track edit dates for
       these pages, so the honest answer is to say nothing. */
    ...(path === "/blog" && newestArticle ? { lastModified: newestArticle } : {}),
    changeFrequency: path === "" || path === "/blog" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/legals/") ? 0.3 : 0.7,
  }));

  /* No `lastModified` for the same reason as the static pages: these change
     only when the repo does, and we do not track per-study edit dates. */
  const caseStudyEntries: MetadataRoute.Sitemap = CASE_STUDIES.map((study) => ({
    url: `${SITE_URL}/case-studies/${study.slug}`,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...caseStudyEntries, ...articleEntries];
}
