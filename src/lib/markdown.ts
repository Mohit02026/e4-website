import { Marked } from "marked";
import sanitizeHtml from "sanitize-html";

/**
 * Renders article bodies from Supabase.
 *
 * We read `body_markdown`, not `body_html`. The content pipeline populates both,
 * but its markdown->HTML step loses content: every pipe table is dropped (7 of
 * 14 articles at the time of writing, including cost tables that carry the
 * substance of the piece), `---` arrives as a literal `<p>---</p>` (12 of 14),
 * and multi-line list blocks collapse into a single paragraph. The markdown
 * column is clean in every article checked, so rendering it here fixes the
 * existing articles without anyone republishing, and makes us independent of
 * that converter going forward.
 *
 * GFM is required, not optional: tables, task lists and strikethrough all come
 * from it.
 */
const marked = new Marked({ gfm: true, breaks: false });

/**
 * Allowlist for everything injected via dangerouslySetInnerHTML.
 *
 * The pipeline is first-party and no article contains raw HTML today, but that
 * is a description of the current data, not a control: `marked` passes raw HTML
 * straight through, so anything that reaches `body_markdown` — a compromised
 * pipeline, a bad paste, a future CMS — reaches the DOM as markup. This is the
 * control. It is an allowlist rather than a blocklist so a tag nobody
 * anticipated is dropped by default.
 *
 * Tag list is exactly what `marked` emits with GFM on: `input` is here for task
 * lists (rendered as a disabled checkbox), and `align` on cells is how GFM
 * column alignment survives.
 */
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr",
    "strong", "em", "del", "code", "pre", "blockquote",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li", "input",
    "a", "img",
    "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "title"],
    img: ["src", "alt", "title"],
    ol: ["start"],
    th: ["align", "colspan", "rowspan"],
    td: ["align", "colspan", "rowspan"],
    input: ["type", "checked", "disabled"],
    code: ["class"],
    pre: ["class"],
  },
  // Only the language hint marked puts on fenced code — not arbitrary classes,
  // which could otherwise borrow the site's own styling to fake UI.
  allowedClasses: { code: [/^language-[\w-]+$/], pre: [/^language-[\w-]+$/] },
  // No `javascript:` or `data:` URLs, and no protocol-relative `//host` links
  // that would silently change origin.
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesAppliedToAttributes: ["href", "src"],
  allowProtocolRelative: false,
};

/**
 * Drops a leading level-1 heading.
 *
 * The route renders the title itself, and most articles repeat it as the first
 * line of the body — which produced two <h1> elements per page. Deliberately
 * anchored to the start and to `#` alone: 3 of 14 articles open with bold text
 * or a plain sentence instead, and a blunter rule would eat real content.
 */
function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#[ \t]+.*(?:\r?\n)+/, "");
}

/**
 * Lets wide tables scroll inside their own box. `body` is `overflow-x: clip`
 * site-wide, so an overflowing table would otherwise be cut off with no way to
 * reach the rest of it.
 *
 * Runs *after* sanitising, on purpose. The wrapper carries a class the site
 * styles, and `div` is not in the allowlist — so article content can never
 * produce one of these itself.
 */
function wrapTables(html: string): string {
  return html
    .replace(/<table/gi, '<div class="table-scroll"><table')
    .replace(/<\/table>/gi, "</table></div>");
}

/** Markdown -> sanitised HTML for injection into `.article-body`. */
export async function renderArticleMarkdown(markdown: string): Promise<string> {
  const html = await marked.parse(stripLeadingH1(markdown));
  return wrapTables(sanitizeHtml(html, SANITIZE_OPTIONS));
}

/**
 * Fallback for a row with no markdown. Same sanitising and table wrapping, and
 * the same leading-heading problem, except here it is already HTML.
 */
export function renderArticleHtml(html: string): string {
  const withoutTitle = html.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, "");
  return wrapTables(sanitizeHtml(withoutTitle, SANITIZE_OPTIONS));
}
