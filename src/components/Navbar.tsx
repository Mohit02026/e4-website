"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/services", label: "Services" },
  // Not in the reference site's nav — added so the new content section is
  // reachable at all. Remove this line if you want strict nav parity.
  { href: "/blog", label: "Insights" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="navbar_component pointer-events-none fixed top-0 right-0 left-0 z-[95]">
      {/* Just a hamburger. The reference has no inline nav links, and the
          wordmark that would sit opposite is commented out in its markup — so
          the empty .nav_title_heading slot below is all that belongs there.
          The logo and CTA live in TopBar (.topb), which floats above this. */}
      <div className="navbar flex items-center justify-between">
        <button
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
          className="menu-button left pointer-events-auto relative z-10 flex h-10 w-10 flex-col items-center justify-center gap-1.5"
        >
          <span
            className={`menu-icon2_line-top block h-[1.5px] w-6 bg-text transition-transform duration-300 ${
              open ? "translate-y-[3.5px] rotate-45" : ""
            }`}
          />
          <span
            className={`menu-icon2_line-bottom block h-[1.5px] w-6 bg-text transition-transform duration-300 ${
              open ? "-translate-y-[3.5px] -rotate-45" : ""
            }`}
          />
        </button>

        <div className="nav_title_heading" />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed inset-0 top-[65px] z-[110] flex flex-col justify-between bg-bg-dark px-8 py-12 text-text-on-dark"
          >
            <nav className="flex flex-col gap-6">
              {[...NAV_LINKS, { href: "/contact", label: "Contact us" }].map(
                (link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.4 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`text-4xl font-medium transition-colors ${
                        pathname === link.href
                          ? "text-white"
                          : "text-text-muted-on-dark hover:text-white"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                )
              )}
            </nav>
            <a
              href="mailto:info@exchangefour.com"
              className="text-sm text-text-muted-on-dark"
            >
              info@exchangefour.com
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
