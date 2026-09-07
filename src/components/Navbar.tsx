"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/services", label: "Services" },
  // Sits here to match the reference, which places Case studies between
  // Services and Contact.
  { href: "/case-studies", label: "Case studies" },
  // Not in the reference site's nav — added so the new content section is
  // reachable at all. Remove this line if you want strict nav parity.
  { href: "/blog", label: "Insights" },
];

/** Length of the panel fade. Shared by the animation and the visibility delay. */
const MENU_FADE_MS = 300;

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  /**
   * Keyboard behaviour for the open menu: Escape closes it, and Tab cycles
   * within it.
   *
   * The panel covers the page but does not contain the page, so without a trap
   * Tab walks straight out of it and into links the visitor cannot see — with
   * the focus ring going somewhere off screen. The hamburger is deliberately
   * part of the cycle: while the menu is open it is the close button, and
   * excluding it would leave Escape as the only way out.
   */
  useEffect(() => {
    if (!open) return;

    const focusable = () => {
      const inPanel = panelRef.current
        ? Array.from(
            panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
          )
        : [];
      return buttonRef.current ? [buttonRef.current, ...inPanel] : inPanel;
    };

    focusable()[1]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable();
      if (items.length < 2) return;

      const index = items.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? index - 1 : index + 1;

      if (index === -1 || next < 0 || next >= items.length) {
        event.preventDefault();
        items[event.shiftKey ? items.length - 1 : 0].focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Closing must hand focus back to what opened it, or focus falls to the top
  // of the document and a keyboard visitor starts over.
  useEffect(() => {
    if (wasOpen.current && !open) buttonRef.current?.focus();
    wasOpen.current = open;
  }, [open]);


  return (
    <header className="navbar_component pointer-events-none fixed top-0 right-0 left-0 z-[95]">
      {/* Just a hamburger. The reference has no inline nav links, and the
          wordmark that would sit opposite is commented out in its markup — so
          the empty .nav_title_heading slot below is all that belongs there.
          The logo and CTA live in TopBar (.topb), which floats above this. */}
      <div className="navbar flex items-center justify-between">
        <button
          ref={buttonRef}
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
          className="menu-button left pointer-events-auto relative z-10 flex h-10 w-10 flex-col items-center justify-center gap-1.5"
        >
          <span
            aria-hidden="true"
            className={`menu-icon2_line-top block h-[1.5px] w-6 bg-text transition-transform duration-300 ${
              open ? "translate-y-[3.5px] rotate-45" : ""
            }`}
          />
          <span
            aria-hidden="true"
            className={`menu-icon2_line-bottom block h-[1.5px] w-6 bg-text transition-transform duration-300 ${
              open ? "-translate-y-[3.5px] -rotate-45" : ""
            }`}
          />
        </button>

        <div className="nav_title_heading" />
      </div>

      <AnimatePresence>
        {open && (
          // AnimatePresence documents a key on every child; a single
          // conditional child usually works without one, but it costs nothing
          // to say which child this is.
          <motion.div
            key="menu"
            ref={panelRef}
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: MENU_FADE_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed inset-0 top-[65px] z-[110] flex flex-col justify-between bg-bg-dark px-8 py-12 text-text-on-dark"
          >
            <nav aria-label="Primary" className="flex flex-col gap-6">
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
