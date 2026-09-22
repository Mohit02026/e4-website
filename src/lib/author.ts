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
  /* "CEO" matches what the article bylines have said publicly on all 29
     published posts. Note /about's team grid still reads "Co-Founder & Chief
     Strategist" for this person and names someone else as CEO — the two are
     inconsistent on the live site, and that is a copy decision, not a code
     one. This follows the bylines because they are the higher-volume claim. */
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
