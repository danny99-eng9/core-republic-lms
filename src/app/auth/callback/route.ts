import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getUserContext, homePathFor } from "@/lib/auth/session";
import { safeInternalPath } from "@/lib/security";

/**
 * Handles Supabase auth redirects: email verification, password recovery
 * and Google OAuth. Exchanges the one-time code for a session, then
 * forwards to a safe `next` path, or to the user's home dashboard based
 * on role and approval (new Google users land on /pending-approval,
 * exactly like email registrations).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");
  const safeNext = nextParam ? safeInternalPath(nextParam, "") || null : null;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (safeNext) {
        return NextResponse.redirect(`${origin}${safeNext}`);
      }
      const ctx = await getUserContext();
      return NextResponse.redirect(
        `${origin}${ctx ? homePathFor(ctx) : "/pending-approval"}`
      );
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent(
      "That link is invalid or has expired. Please try again."
    )}`
  );
}
