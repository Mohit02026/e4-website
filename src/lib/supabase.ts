import { createClient } from "@supabase/supabase-js";

/**
 * Read-only Supabase client for published SEO content.
 *
 * This uses the ANON (publishable) key only. That key is safe to expose — it is
 * inlined into the client bundle by NEXT_PUBLIC_* and is gated server-side by
 * row-level security. The service_role key must never appear in this app: it
 * bypasses RLS entirely and would hand full write access to anyone who opened
 * devtools. Content is written by the separate Python service.
 */
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
