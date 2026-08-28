import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * `trailingSlash: true` was tried, to match the reference serving
   * exchangefour.com/about/ — but it also applies to route handlers, which made
   * the API route this app had at the time 308-redirect and broke its contract.
   *
   * Not worth it: Next already answers the legacy /about/ form with a 308 to
   * /about, and a permanent redirect consolidates ranking signals perfectly
   * well. The trade was a real defect for a cosmetic URL difference.
   */

  async redirects() {
    return [
      /**
       * Apex → www, preserving the path.
       *
       * The previous site was published on the bare domain, so Google has
       * exchangefour.com/about, /services and /contact indexed. GoDaddy's
       * domain forwarding only redirects the root — every deeper path 404s,
       * which drops those URLs from the index instead of passing their ranking
       * to the new location. Handling it here redirects the whole path space.
       *
       * `has.value` is compiled as `^<value>$` (see matchHas in
       * next/dist/shared/lib/router/utils/prepare-destination.js), so this
       * cannot also match www.exchangefour.com and self-redirect. The dot is
       * escaped because that value is a regex, not a literal.
       *
       * Inert until exchangefour.com is pointed at this service: no request
       * arrives with that Host until then.
       */
      {
        source: "/:path*",
        has: [{ type: "host", value: "exchangefour\\.com" }],
        destination: "https://www.exchangefour.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
