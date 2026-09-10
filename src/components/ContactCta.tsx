import ContactFormLazy from "@/components/ContactFormLazy";

/**
 * The contact section that closes the reference's inner pages.
 *
 * On /about and /services the reference renders this as a full
 * `.section_contact_form.contact_section` — a two-column block with
 * "Build what's next." opposite the form. On the homepage the same section
 * ships with `display: none`, which is why it belongs here rather than in the
 * footer, and why the homepage must not render it.
 *
 * Class names mirror the reference so page-audit can diff like for like.
 */
export default function ContactCta() {
  return (
    <section className="section_contact_form contact_section contact_page_form_section">
      <div className="padding-global padding-xxlarge">
        <div className="mx-auto w-full max-w-[80rem]">
          <div className="content_wrapper s_req_content_wrapper">
            <div className="content_1 s_cfo_c1">
              <h2 className="heading-style-h1">Build what&rsquo;s next.</h2>
              <div className="mt-6 flex flex-col gap-2">
                <div className="text-[1rem] leading-[1.2] text-text-muted opacity-50">
                  Let&rsquo;s get to work!
                </div>
              </div>
            </div>

            <div className="content_2 s_cfo_c2">
              <ContactFormLazy />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
