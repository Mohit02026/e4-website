/**
 * EmailJS configuration.
 *
 * These three values are public by design — EmailJS sends from the browser, so
 * they are always visible in the client bundle. They are read from the
 * environment rather than hardcoded so the account can be changed without a
 * code edit, and NEXT_PUBLIC_ because the client is what needs them.
 *
 * The service and template already exist on the account and are the same pair
 * the previous site used, so the delivered email keeps its original format.
 */
export const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
export const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
export const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

export function isEmailJsConfigured(): boolean {
  return Boolean(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY);
}
