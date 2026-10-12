import type { Attribution } from "@/lib/attribution";

/**
 * Enquiry notifications, sent through Resend's HTTP API.
 *
 * This replaced SMTP, and the reason is not preference. Nodemailer resolves the
 * mail host itself and picks one of the returned addresses **at random**, then
 * caches it; Railway's container has no IPv6 egress, so once it picked one of
 * Gmail's IPv6 addresses every send failed with ENETUNREACH and then a flat
 * 10s timeout until the process restarted. Measured 4/4 failures in production.
 * Resend is plain HTTPS over `fetch` — the same transport the CRM write already
 * uses successfully from the same container — so there is no socket, no DNS
 * family to get wrong, and no 10s stall on the visitor's submit.
 *
 * It also retires the Gmail app password that used to live in SMTP_PASS.
 *
 * No SDK: `ghl.ts` already calls its API with bare `fetch`, and one POST does
 * not justify a dependency.
 */

const API_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;

/**
 * Hardcoded rather than configurable, because it is not free-form: the domain
 * has to be verified in the Resend account or the send is rejected. Changing it
 * means changing Resend too, so a code edit is the honest place for it.
 */
const FROM = "Exchange Four Website <e4website@info.exchangefour.com>";

type MailConfig = { apiKey: string; to: string };

export function getMailConfig(): MailConfig | null {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFY_TO;
  if (!apiKey || !to) return null;
  return { apiKey, to };
}

/**
 * Strips CR/LF from anything that lands in a header.
 *
 * A newline inside a subject is how header injection works. Resend sends JSON
 * rather than raw headers, so this is belt and braces, not the only guard.
 */
function headerSafe(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, 200);
}

/** Enquiry text is attacker-controlled and goes into HTML. Escape everything. */
function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Attribution as label/value pairs, omitting whatever the visitor had none of. */
function sourceRows(a: Attribution | null): Array<[string, string]> {
  if (!a) return [["Source", "Not recorded (nothing stored in this visitor's browser)"]];

  const rows: Array<[string, string]> = [
    ["Source", `${a.utmSource ?? "direct"}${a.utmMedium ? ` / ${a.utmMedium}` : ""}`],
  ];
  if (a.utmCampaign) rows.push(["Campaign", a.utmCampaign]);
  if (a.landingPage) rows.push(["Landed on", a.landingPage]);
  if (a.referrer) rows.push(["Referrer", a.referrer]);
  if (a.capturedAt) rows.push(["First seen", a.capturedAt]);
  return rows;
}

/** Plain-text alternative. Every HTML mail needs one; some clients show only this. */
function textBody(n: Notification): string {
  return [
    "NEW WEBSITE ENQUIRY",
    "",
    `Name:   ${n.name}`,
    `Email:  ${n.email}`,
    "",
    "Message:",
    n.message,
    "",
    "----",
    ...sourceRows(n.attribution).map(([k, v]) => `${k}: ${v}`),
    "",
    "Reply to this email to answer the enquirer directly.",
  ].join("\n");
}

function htmlBody(n: Notification): string {
  const meta = sourceRows(n.attribution)
    .map(
      ([k, v]) => `
          <tr>
            <td style="padding:3px 16px 3px 0;color:#6b6b6b;font-size:13px;white-space:nowrap;">${esc(k)}</td>
            <td style="padding:3px 0;color:#1a1a1a;font-size:13px;word-break:break-word;">${esc(v)}</td>
          </tr>`,
    )
    .join("");

  /* Table layout and inline styles throughout: mail clients strip <style>
     blocks and have no flexbox worth relying on. */
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#f1edea;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">New enquiry from ${esc(n.name)} — ${esc(n.email)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1edea;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e3dcd6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">

        <tr><td style="background:#16181d;padding:22px 28px;">
          <div style="color:#b98d37;font-size:11px;letter-spacing:.16em;text-transform:uppercase;">Exchange Four Agency</div>
          <div style="color:#ffffff;font-size:21px;font-weight:600;padding-top:5px;">New website enquiry</div>
        </td></tr>

        <tr><td style="padding:26px 28px 6px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="padding:0 16px 6px 0;color:#6b6b6b;font-size:13px;white-space:nowrap;">Name</td>
              <td style="padding:0 0 6px;color:#1a1a1a;font-size:15px;font-weight:600;">${esc(n.name)}</td>
            </tr>
            <tr>
              <td style="padding:0 16px 0 0;color:#6b6b6b;font-size:13px;white-space:nowrap;">Email</td>
              <td style="padding:0;font-size:15px;word-break:break-all;">
                <a href="mailto:${esc(n.email)}" style="color:#1a1a1a;">${esc(n.email)}</a>
              </td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="padding:18px 28px 0;">
          <div style="color:#6b6b6b;font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding-bottom:8px;">Message</div>
          <div style="border-left:3px solid #b98d37;background:#faf8f6;padding:14px 16px;color:#1a1a1a;font-size:15px;line-height:1.55;white-space:pre-wrap;">${esc(n.message)}</div>
        </td></tr>

        <tr><td style="padding:22px 28px 0;">
          <div style="border-top:1px solid #e9e3dd;padding-top:14px;">
            <div style="color:#6b6b6b;font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding-bottom:8px;">Where they came from</div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${meta}
            </table>
          </div>
        </td></tr>

        <tr><td style="padding:20px 28px 26px;">
          <a href="mailto:${esc(n.email)}" style="display:inline-block;background:#b98d37;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:11px 22px;">Reply to ${esc(n.name)}</a>
          <div style="color:#8a8a8a;font-size:12px;padding-top:12px;">Replying to this email reaches the enquirer directly.</div>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body></html>`;
}

export type Notification = {
  name: string;
  email: string;
  message: string;
  attribution: Attribution | null;
};

/**
 * Sends the notification. Throws on failure so the caller decides what that
 * means — a failed notification is not automatically a failed submission.
 */
export async function sendEnquiryNotification(
  config: MailConfig,
  notification: Notification,
): Promise<void> {
  const name = headerSafe(notification.name);
  const safe = { ...notification, name };

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: [config.to],
      // Replying goes to the person who wrote in, not the sending mailbox.
      reply_to: notification.email,
      subject: `New website enquiry — ${name}`,
      html: htmlBody(safe),
      text: textBody(safe),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!res.ok) {
    // Resend echoes the reason; truncated so a long body cannot flood the log.
    throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}
