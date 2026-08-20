import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  alternates: { canonical: "/legals/cookie-policy" },
  title: "Cookie Policy | Exchange Four Agency",
  description:
    "This site sets no cookies and runs no analytics or advertising trackers.",
};

export default function CookiePage() {
  return (
    <LegalPage title="Cookie Policy" lastUpdated="20 August 2026">
      <p>
        A cookie is a small file a website asks your browser to store, usually so
        it can recognise you on a later visit or track what you do across sites.
      </p>

      <h2>This site does not use cookies</h2>
      <p>
        www.exchangefour.com sets no cookies. There are no analytics cookies, no
        advertising or retargeting pixels, and no third-party trackers embedded in
        these pages. That is why you are not asked to accept anything when you
        arrive — there is nothing to consent to.
      </p>
      <p>
        We also do not store anything in your browser’s local or session storage.
      </p>

      <h2>What happens instead</h2>
      <p>
        Our hosting provider records standard technical information each time a
        page is served, such as IP address, browser type and the page requested.
        That comes from the request itself rather than from a cookie, and it is
        described in our{" "}
        <a href="/legals/privacy-policy">Privacy Policy</a>.
      </p>
      <p>
        We load a small number of font and asset files needed to display the
        site. These are fetched to render the page and are not used to identify
        or track you.
      </p>

      <h2>Links to other sites</h2>
      <p>
        If you follow a link away from this site, the site you arrive at may set
        its own cookies. We do not control those and their own policies apply.
      </p>

      <h2>If this changes</h2>
      <p>
        Should we later introduce analytics or any other cookie-setting tool, we
        will update this page before doing so and, where consent is required, ask
        for it first.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy can go to{" "}
        <a href="mailto:info@exchangefour.com">info@exchangefour.com</a>.
      </p>
    </LegalPage>
  );
}
