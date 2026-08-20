import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/**
 * Connection smoke test — not the real content-rendering route.
 *
 * force-dynamic matters here: every other route in this app prerenders to
 * static at build time, and without it Next would try to run this query during
 * `next build` and bake the result into the bundle.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await supabase
    .from("pages")
    .select("*")
    .eq("status", "published");

  if (error) {
    // Surfaced rather than swallowed — for a connection test, the error text
    // (missing table vs RLS refusal vs bad key) is the useful output.
    return NextResponse.json(
      { ok: false, error: error.message, code: error.code, hint: error.hint },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, count: data?.length ?? 0, rows: data });
}
