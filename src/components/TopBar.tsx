import Image from "next/image";
import Link from "next/link";

/**
 * The reference's `.topb` — a fixed bar above the navbar holding the only logo
 * that actually renders on the site, plus the gold CTA.
 *
 * Worth knowing: the site also ships a large gradient wordmark SVG in
 * `.hero_title_heading` and a copy in `.nav_title_heading`, but *both are inside
 * HTML comments* and never render. `eflogo.png` here is the real logo.
 */
export default function TopBar() {
  return (
    <div className="topb">
      <div className="topimg">
        <Link href="/">
          <Image
            src="/eflogo.png"
            alt="Exchange Four Agency"
            width={250}
            height={63}
            priority
          />
        </Link>
      </div>
      <div className="topbtn">
        <Link href="/contact">Let&apos;s Talk</Link>
      </div>
    </div>
  );
}
