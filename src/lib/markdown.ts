import { Marked } from "marked";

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
 * reach the rest of it. Safe as a string transform: this HTML is our own
 * renderer's output and article tables are never nested.
 */
function wrapTables(html: string): string {
  return html
    .replace(/<table/gi, '<div class="table-scroll"><table')
    .replace(/<\/table>/gi, "</table></div>");
}

/** Markdown -> HTML for injection into `.article-body`. */
export async function renderArticleMarkdown(markdown: string): Promise<string> {
  return wrapTables(await marked.parse(stripLeadingH1(markdown)));
}

/**
 * Fallback for a row with no markdown. Same table wrapping, and the same
 * leading-heading problem, except here it is already HTML.
 */
export function renderArticleHtml(html: string): string {
  return wrapTables(html.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, ""));
}
