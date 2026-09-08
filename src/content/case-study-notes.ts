/**
 * Written additions to the case studies.
 *
 * Kept apart from `case-studies.ts` on purpose: that file is generated from the
 * source decks and gets overwritten, this one is edited by hand.
 *
 * Every sentence here is traceable to something — the client's own website (or
 * its archived copy, where the site is gone), the source decks, or published
 * research that is cited on the page. Nothing describes what happened inside an
 * engagement, because the decks do not record it and inventing it would put
 * fiction next to a named client and a revenue figure.
 */

export type ClientNote = {
  /** What the business is, in its own words. */
  about: string;
  /** Where `about` came from, shown to the reader. */
  aboutSource: { label: string; archivedYear?: string };
  /** Benchmark framing for the headline figure, with a citation. */
  reading?: { text: string; sourceLabel: string; sourceUrl: string };
  /** Our own articles worth reading alongside this study. */
  relatedReading?: { slug: string; title: string }[];
};

/**
 * What each service involves as a discipline — written once per discipline
 * rather than per client, so 23 pages do not repeat one another.
 */
export const DISCIPLINE_NOTES: Record<string, { title: string; text: string }> = {
  "website-design": {
    title: "What a build like this involves",
    text: "A launch build is three problems at once: saying what the business does clearly enough that a stranger understands it in seconds, giving search engines a structure they can read, and making the path to an enquiry short. The design work is the visible part; the structural decisions — how pages are named, what each one is for, how service areas are described — are what determine whether the site is still working a year later.",
  },
  seo: {
    title: "What this kind of SEO work involves",
    text: "Organic growth comes from three things done consistently: fixing what stops search engines reading the site, publishing content that answers what buyers actually search for, and earning enough credibility signals that the pages rank. None of it moves quickly. The work is cumulative, which is why results are reported over months rather than weeks.",
  },
  "google-ads": {
    title: "What paid search work involves",
    text: "Paid search is bought attention, so structure decides whether it pays. Campaigns are built around buyer intent rather than product names, budget is concentrated on the searches that convert, and the terms that waste spend are excluded deliberately. Conversion tracking has to be correct before any of that can be judged — an account without it is guessing.",
  },
  shopify: {
    title: "What a store build like this involves",
    text: "An ecommerce build is judged on one number: the share of visitors who buy. That comes from the unglamorous parts — how products are grouped, how few steps stand between interest and checkout, how the store behaves on a phone. Design carries the brand, but conversion is usually won in the checkout flow and lost in page speed.",
  },
  funnels: {
    title: "What funnel and automation work involves",
    text: "A funnel is a sequence with one job per step: capture interest cheaply, then increase order value once someone has already bought. Email automation is what keeps it running without anyone remembering to send anything — welcome sequences, follow-up for the people who did not convert, and reminders for abandoned carts.",
  },
  "full-service": {
    title: "What a full-service engagement involves",
    text: "When several things are broken at once, the order matters more than the effort. Diagnosis comes first — pricing errors, broken tracking, misconfigured feeds — because optimising on top of bad data produces confident wrong answers. Only then is it worth rebuilding campaigns, and only after that is it worth spending more.",
  },
  influencer: {
    title: "What a campaign like this involves",
    text: "Organic reach at scale depends on distribution, not production. A network of accounts seeds the same asset across platforms simultaneously, then attention is moved toward whichever cut is performing while the window is still open. Speed is the constraint: social attention on a single piece of content is measured in days.",
  },
  youtube: {
    title: "What YouTube work involves",
    text: "A channel grows on two things: the recommendation system deciding your video is worth suggesting, and search finding it. That means titles, descriptions and thumbnails treated as ranking factors rather than decoration, published on a cadence steady enough for the platform to learn what the channel is about. Watch time matters more than views, because it is what the platform optimises for.",
  },
};

/** Maps the deck's service strings onto the disciplines above. */
export function disciplineFor(service: string): string | null {
  const s = service.toLowerCase();
  if (s.includes("website design")) return "website-design";
  if (s.includes("shopify")) return "shopify";
  if (s.includes("funnel")) return "funnels";
  if (s.includes("influencer") || s.includes("social media")) return "influencer";
  if (s.includes("youtube") || s.includes("viral") || s.includes("trending") || s.includes("brand promotion"))
    return "youtube";
  if (s.includes("full-service")) return "full-service";
  if (s.includes("google ads")) return "google-ads";
  if (s.includes("seo")) return "seo";
  return null;
}

export const CLIENT_NOTES: Record<string, ClientNote> = {
  "reliable-translations": {
    about:
      "The company serves a broader base than the phrase “translation services” suggests: its own site lists businesses, government, healthcare, schools and law firms, in “any language.” It also sells on precision rather than speed, leading with “honest, detail-oriented and precise translations.” Both facts shape what the campaign had to target — buyers in those sectors search deliberately, often with compliance or legal exposure behind the request, and they compare on credibility before price.",
    aboutSource: { label: "reliabletranslations.com" },
    reading: {
      text: "672 qualified leads is the figure to read carefully here, because “qualified” is doing the work. Volume alone tells an owner nothing — the number that matters is what share of enquiries a salesperson would accept, and what each one costs to produce. A pipeline that closes six figures from 672 leads is a different business from one that needs ten times the volume for the same result.",
      sourceLabel: "Cost per lead vs cost per acquisition",
      sourceUrl: "/blog/cost-per-lead-vs-cost-per-acquisition-which-number-should-an-owner-actually-run-on",
    },
    relatedReading: [
      {
        slug: "how-to-qualify-leads-the-scoring-system-that-stops-owners-wasting-time-on-bad-fits",
        title: "How to Qualify Leads: The Scoring System That Stops Owners Wasting Time on Bad Fits",
      },
      {
        slug: "cost-per-lead-vs-cost-per-acquisition-which-number-should-an-owner-actually-run-on",
        title: "Cost Per Lead vs Cost Per Acquisition: Which Number Should an Owner Actually Run On?",
      },
    ],
  },
};
