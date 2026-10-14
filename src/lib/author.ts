import { SITE_URL } from "@/lib/site";

/**
 * The byline behind every article.
 *
 * A constant rather than a column on `pages`: the content pipeline has no
 * author field, and every published article already states the same byline in
 * its own body markdown ("**By Avi Vatsa — CEO, Exchange Four Agency**"). A DB
 * column would give one fact two sources that could disagree.
 *
 * A bare name is a weak authorship signal — Google's guidance asks for a URL
 * that uniquely identifies the author — so `url` points at the team card on
 * /about carrying the same name, and `sameAs` at the profile that verifies it.
 * Both were confirmed by the site owner before being published: this asserts,
 * machine-readably, that a specific real person wrote these pages, so it is not
 * a value to guess at or copy from a third party's suggestion.
 */
export const ARTICLE_AUTHOR = {
  name: "Avi Vatsa",
  /* Matches the article bylines — 64 of 65 published posts state it — and, as
     of 2026-10-14, /about's team card too. Those two disagreed for a month:
     /about named Devin Angus as CEO while every byline named Avi. Resolved in
     favour of the bylines, since Devin is named in none of the articles. If
     this ever changes, `TEAM` in lib/content has to change with it — a site
     that names two CEOs weakens the authorship signal this exists to carry. */
  jobTitle: "CEO",
  /** Anchor on /about. Must stay in step with the team card's `slug`. */
  slug: "avi-vatsa",
  linkedIn: "https://ae.linkedin.com/in/avi-vatsa-714b4bab",
} as const;

/** `Person` node for schema.org, shared by every article. */
export function authorSchema() {
  return {
    "@type": "Person",
    name: ARTICLE_AUTHOR.name,
    jobTitle: ARTICLE_AUTHOR.jobTitle,
    url: `${SITE_URL}/about#${ARTICLE_AUTHOR.slug}`,
    sameAs: [ARTICLE_AUTHOR.linkedIn],
  };
}
