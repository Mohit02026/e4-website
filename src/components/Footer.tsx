import Link from "next/link";

const LEGAL_LINKS = [
  { href: "/legals/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/legals/privacy-policy", label: "Privacy Policy" },
  { href: "/legals/cookie-policy", label: "Cookie Policy" },
];

/**
 * The reference's footer is deliberately minimal — a copyright line and three
 * legal links, and nothing else. No CTA block, no email, no embedded form: the
 * contact form is a separate section that ships `display: none` on the homepage.
 *
 * It also has no background of its own, so it reads against whatever the circle
 * masks have left the page background as at that scroll depth (navy, at the end).
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="padding-global padding-small">
        <div className="mx-auto w-full max-w-[80rem]">
          <div className="footer_content">
            <div className="footer-divider" />
            <div>
              <span className="copyright-c">&copy;</span> {year} Exchange Four
              Agency. All rights reserved.
            </div>
            <div className="flex_row gap_2">
              {LEGAL_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="footer_terms_link"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
